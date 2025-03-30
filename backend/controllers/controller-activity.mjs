import dayjs from 'dayjs';
import ActivityDao from '../dao/dao-activity.mjs';
import RepetitionValidator from '../components/RepetitionValidator.mjs';
class ActivityController {
    constructor() {
        this.activityDao = new ActivityDao();
        this.repetitionValidator = new RepetitionValidator();
    }


    async checkTimeConflicts(date, startTime, endTime, userId, excludeIds = []) {
        const existingActivities = await this.activityDao.getActivityByDate(date, userId);
        return existingActivities.some(existing => {
            if (excludeIds.includes(existing.id)) {
                return false;
            }
            const existingStart = dayjs(existing.start_time);
            const existingEnd = dayjs(existing.end_time);
            return startTime.isBefore(existingEnd) && endTime.isAfter(existingStart);
        });
    }

    async preCheckAllConflicts(dates, startHour, startMinute, endHour, endMinute, userId, excludeIds = []) {
        const conflicts = [];

        for (const date of dates) {
            const startTime = date.hour(startHour).minute(startMinute);
            const endTime = date.hour(endHour).minute(endMinute);

            const hasConflict = await this.checkTimeConflicts(
                date.format('YYYY-MM-DD'),
                startTime,
                endTime,
                userId,
                excludeIds
            );

            if (hasConflict) {
                conflicts.push({
                    date: date.format('YYYY-MM-DD'),
                    start_time: startTime.format('HH:mm'),
                    end_time: endTime.format('HH:mm')
                });
            }
        }

        return conflicts;
    }

    getDayNumber(day) {
        const dayMap = {
            'mon': 1, 'tue': 2, 'wed': 3, 'thu': 4,
            'fri': 5, 'sat': 6, 'sun': 0
        };
        return dayMap[day];
    }

    generateDates(activity) {
        const dates = [];
        const startDate = dayjs(activity.date);
        const endDate = activity.end_date ? dayjs(activity.end_date) : dayjs(activity.date).add(1, 'year');
        const pattern = this.repetitionValidator.parseRepetition(activity.repetition);

        switch (pattern.frequency) {
            case 'daily':
                let currentDaily = startDate;
                while (currentDaily.isBefore(endDate) || currentDaily.isSame(endDate, 'day')) {
                    dates.push(currentDaily);
                    currentDaily = currentDaily.add(1, 'day');
                }
                break;

            case 'weekly':
                let currentWeekly = startDate;
                while (currentWeekly.isBefore(endDate) || currentWeekly.isSame(endDate, 'day')) {
                    if (pattern.days.length > 0) {
                        pattern.days.forEach(day => {
                            const dayNum = this.getDayNumber(day);
                            const date = currentWeekly.day(dayNum);
                            if ((date.isAfter(startDate) || date.isSame(startDate, 'day')) &&
                                (date.isBefore(endDate) || date.isSame(endDate, 'day'))) {
                                dates.push(date);
                            }
                        });
                    } else {
                        dates.push(currentWeekly);
                    }
                    currentWeekly = currentWeekly.add(1, 'week');
                }
                break;

            case 'every-two-week':
                let currentBiweekly = startDate;
                while (currentBiweekly.isBefore(endDate) || currentBiweekly.isSame(endDate, 'day')) {
                    if (pattern.days.length > 0) {
                        pattern.days.forEach(day => {
                            const dayNum = this.getDayNumber(day);
                            const date = currentBiweekly.day(dayNum);
                            if ((date.isAfter(startDate) || date.isSame(startDate, 'day')) &&
                                (date.isBefore(endDate) || date.isSame(endDate, 'day'))) {
                                dates.push(date);
                            }
                        });
                    } else {
                        dates.push(currentBiweekly);
                    }
                    currentBiweekly = currentBiweekly.add(2, 'week');
                }
                break;

            case 'monthly':
                let currentMonthly = startDate;
                while (currentMonthly.isBefore(endDate) || currentMonthly.isSame(endDate, 'day')) {
                    dates.push(currentMonthly);
                    currentMonthly = currentMonthly.add(1, 'month');
                }
                break;

            default:
                dates.push(startDate);
        }

        return dates;
    }


    async addActivity(activity) {
        try {
            this.repetitionValidator.validate(activity.repetition);
            const currentDateTime = dayjs();
            const activityDate = dayjs(activity.date);
            const activityStartTime = dayjs(activity.start_time);

            // Validazioni temporali
            if (activityDate.format('YYYY-MM-DD') === currentDateTime.format('YYYY-MM-DD')) {
                if (activityStartTime.isBefore(currentDateTime)) {
                    throw new Error('Cannot add activities with start time before current time.');
                }
            } else if (activityDate.isBefore(currentDateTime, 'day')) {
                throw new Error('Cannot add activities for past dates.');
            }

            const originalStartTime = dayjs(activity.start_time);
            const originalEndTime = dayjs(activity.end_time);

            if (originalStartTime.isAfter(originalEndTime)) {
                throw new Error('Start time must be before end time.');
            }

            // Gestione attività ricorrenti
            if (activity.repetition !== 'never') {
                if (!activity.end_date) {
                    activity.end_date = dayjs(activity.date).add(1, 'year').format('YYYY-MM-DD');
                }
                activity.series_id = Date.now();
            } else {
                activity.end_date = null;
                activity.series_id = null;
            }

            // Per attività singole
            if (activity.repetition === 'never') {
                const newActivityId = await this.activityDao.addActivity(activity);
                activity.id = newActivityId;
                return [activity];
            }

            // Per attività ricorrenti
            const dates = this.generateDates(activity);
            const startHour = originalStartTime.hour();
            const startMinute = originalStartTime.minute();
            const endHour = originalEndTime.hour();
            const endMinute = originalEndTime.minute();

            // Creazione attività
            const addedActivities = [];
            for (const date of dates) {
                const newActivity = { ...activity };
                const dateStr = date.format('YYYY-MM-DD');
                newActivity.date = dateStr;
                newActivity.start_time = date.hour(startHour).minute(startMinute).format('YYYY-MM-DDTHH:mm:ss');
                newActivity.end_time = date.hour(endHour).minute(endMinute).format('YYYY-MM-DDTHH:mm:ss');

                const newActivityId = await this.activityDao.addActivity(newActivity);
                newActivity.id = newActivityId;
                addedActivities.push(newActivity);
            }

            return addedActivities;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    async deleteRepeatedActivities(activityId, deleteOption = 'all', fromDate = null) {
        try {
            const activity = await this.activityDao.getActivityById(activityId);
            if (!activity) {
                throw new Error('Activity not found');
            }

            // Se l'attività non è parte di una serie, non può essere eliminata come ripetuta
            if (activity.series_id === null || activity.repetition === 'never') {
                throw new Error('Activity is not part of a series');
            }

            const currentDate = dayjs();
            let startDate = currentDate;

            // Handle fromDate for the 'from-this' option
            if (deleteOption === 'from-this') {
                // Validate fromDate format
                if (!dayjs(fromDate, 'YYYY-MM-DD', true).isValid()) {
                    throw new Error('Invalid fromDate format. Expected YYYY-MM-DD');
                }

                // Use the provided fromDate as the starting point
                startDate = dayjs(fromDate);

                // Ensure we're not deleting past activities
                if (startDate.isBefore(currentDate, 'day')) {
                    throw new Error('Cannot delete activities from past dates');
                }
            }

            // Fetch all related activities starting from the current date
            const relatedActivities = await this.activityDao.getRelatedActivities(
                activity.idUser,
                currentDate.format('YYYY-MM-DD'),
                activity
            );

            // Filter activities to delete based on the delete option
            let activitiesToDelete = [];
            const selectedActivityDate = dayjs(activity.date);
            switch (deleteOption) {
                case 'week': {
                    // Delete activities within the selected activity's week
                    const startOfWeek = selectedActivityDate.startOf('week');
                    const endOfWeek = selectedActivityDate.endOf('week').add(1, 'day'); // Include the end of the week
                    activitiesToDelete = relatedActivities.filter(act => {
                        const actDate = dayjs(act.date);
                        return (actDate.isSame(startOfWeek, 'day') ||
                            (actDate.isAfter(startOfWeek, 'day')) &&
                                (actDate.isBefore(endOfWeek, 'day') || actDate.isSame(endOfWeek, 'day')));
                    });
                    break;
                }

                case 'month': {
                    // Delete activities within the selected activity's month
                    const startOfMonth = selectedActivityDate.startOf('month');
                    const endOfMonth = selectedActivityDate.endOf('month');

                    activitiesToDelete = relatedActivities.filter(act => {
                        const actDate = dayjs(act.date);
                        return (actDate.isSame(startOfMonth, 'day') ||
                            (actDate.isAfter(startOfMonth, 'day')) &&
                                (actDate.isBefore(endOfMonth, 'day') || actDate.isSame(endOfMonth, 'day')));
                    });
                    break;
                }

                case 'from-this': {
                    // Delete activities starting from the specified date
                    activitiesToDelete = relatedActivities.filter(act => {
                        const actDate = dayjs(act.date);
                        return actDate.isAfter(startDate, 'day') ||
                            actDate.isSame(startDate, 'day');
                    });
                    break;
                }

                case 'all':
                default:
                    // Delete all future activities
                    activitiesToDelete = relatedActivities;
                    break;
            }

            // Perform the deletion
            const deletedIds = [];
            for (const act of activitiesToDelete) {
                await this.activityDao.deleteActivity(act.id);
                deletedIds.push(act.id);
            }

            // Return the result with clear information
            return {
                message: `Successfully deleted ${deletedIds.length} activities`,
                deleteOption,
                deletedActivities: activitiesToDelete,
                totalRelatedActivities: relatedActivities.length,
                startDate: currentDate.format('YYYY-MM-DD'),
                endDate: deleteOption === 'week'
                    ? selectedActivityDate.endOf('week').format('YYYY-MM-DD')
                    : deleteOption === 'month'
                        ? selectedActivityDate.endOf('month').format('YYYY-MM-DD')
                        : 'end of series'
            };
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async editActivity(activity, editOption = 'single') {
        try {
            const originalActivity = await this.activityDao.getActivityById(activity.id);
            if (!originalActivity) {
                throw new Error('Activity not found');
            }

            // Time validations and initial setup
            const currentDateTime = dayjs();
            const activityDate = dayjs(activity.date);
            const startTime = dayjs(activity.start_time);
            const endTime = dayjs(activity.end_time);

            if (activityDate.isSame(currentDateTime, 'day') && startTime.isBefore(currentDateTime)) {
                throw new Error('Cannot edit activities to start before current time.');
            }
            if (activityDate.isBefore(currentDateTime, 'day')) {
                throw new Error('Cannot edit activities for past dates.');
            }
            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }

            // Calculate day offset between original and new date
            const originalStartDate = dayjs(originalActivity.date);
            const newStartDate = dayjs(activity.date);
            const dayOffset = newStartDate.startOf('day').diff(originalStartDate.startOf('day'), 'day');

            const parsedOriginal = this.repetitionValidator.parseRepetition(originalActivity.repetition);
            const parsedNew = this.repetitionValidator.parseRepetition(activity.repetition);

            // If pattern changed, handle differently
            if (activity.repetition === 'never') {
                return this.handleSingleEdit(activity, originalActivity);
            }
            if (originalActivity.repetition !== activity.repetition) {
                return this.handlePatternChange(activity, originalActivity, editOption, currentDateTime);
            }

            // Handle based on repetition type and edit option
            switch (parsedNew.frequency) {
                case 'daily':
                    return this.handleDailyEdit(activity, originalActivity, editOption, dayOffset, currentDateTime);
                case 'weekly':
                case 'every-two-week':
                case 'monthly':
                    return this.handleNonCustomEdit(activity, originalActivity, editOption, dayOffset, currentDateTime);
                default:
                    // Handle single activity edit
                    return this.handleSingleEdit(activity, originalActivity);
            }

        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async handlePatternChange(activity, originalActivity, editOption, currentDateTime) {
        // Delete affected activities based on edit option
        const activitiesToDelete = await this.getActivitiesToDelete(originalActivity, editOption, currentDateTime, activity);
        await Promise.all(activitiesToDelete.map(a => this.activityDao.deleteActivity(a.id)));
        // Generate new activities with new pattern
        const newActivities = [];
        if (editOption !== 'single') {

            let startDate;
            if (editOption === 'all' && activitiesToDelete.length > 0) {
                const earliestFutureActivity = activitiesToDelete[0];
                const activityDayOfWeek = dayjs(activity.date).day();
                // Start from the earliest future activity date
                startDate = dayjs(earliestFutureActivity.date);

                // Adjust to match the day of week of the modified activity
                if (startDate.day() !== activityDayOfWeek) {
                    // Move forward to the next occurrence of the desired day of week
                    const daysToAdd = (activityDayOfWeek + 7 - startDate.day()) % 7;
                    startDate = startDate.add(daysToAdd, 'day');
                }

                // If the calculated start date is in the past, find the next valid date
                if (startDate.isBefore(currentDateTime, 'day')) {
                    startDate = dayjs(activity.date);
                    while (startDate.isBefore(currentDateTime, 'day')) {
                        startDate = startDate.add(7, 'day');
                    }
                }
            } else {
                startDate = dayjs(activity.date);
            }
            const dates = this.generateDates({
                ...activity,
                date: startDate.format('YYYY-MM-DD'),
                end_date: originalActivity.end_date
            });
            const new_series_id = editOption == 'all' ? originalActivity.series_id : Date.now()
            for (const date of dates) {
                if (date.isBefore(currentDateTime, 'day')) continue;

                const newAct = {
                    ...activity,
                    end_date: originalActivity.end_date,//rimane la stessa di prima anche se i gionri scalano
                    series_id: new_series_id,
                    date: date.format('YYYY-MM-DD'),
                    start_time: date.format('YYYY-MM-DD') + activity.start_time.substring(10),
                    end_time: date.format('YYYY-MM-DD') + activity.end_time.substring(10)
                };
                const newId = await this.activityDao.addActivity(newAct);
                newActivities.push({ ...newAct, id: newId });
            }
        } else {
            // For single edit, just update the selected activity
            activity.series_id = null; // Detach from series
            await this.activityDao.editActivity(activity);
            newActivities.push(activity);
        }

        return {
            message: `Pattern changed and ${newActivities.length} activities created`,
            updatedActivities: newActivities
        };
    }
    async handleCustomPatternEdit(activity, originalActivity, editOption, dayOffset, currentDateTime) {
        // Get activities to update based on edit option
        const activitiesToUpdate = await this.getActivitiesToDelete(originalActivity, editOption, currentDateTime, activity);
        await Promise.all(activitiesToUpdate.map(a => this.activityDao.deleteActivity(a.id)));

        // Generate new activities with the custom pattern
        const newActivities = [];

        // Get all related activities to find the earliest date after current
        const relatedActivities = await this.activityDao.getRelatedActivities(
            originalActivity.idUser,
            currentDateTime.format('YYYY-MM-DD'),
            originalActivity
        );

        // Determine start date based on editOption and dayOffset
        let startDate;
        if (editOption === 'all' && relatedActivities.length > 0) {
            startDate = dayjs(relatedActivities[0].date).add(dayOffset, 'day');
            if (startDate.isBefore(currentDateTime, 'day')) {
                startDate = currentDateTime;
            }
        } else {
            startDate = dayjs(activity.date);
        }

        // Determine end date
        let endDate;
        if (originalActivity.end_date) {
            endDate = dayjs(originalActivity.end_date).add(dayOffset, 'day');
            if (endDate.isBefore(startDate, 'day')) {
                endDate = startDate.add(1, 'year');
            }
        } else {
            endDate = startDate.add(1, 'year');
        }

        // Parse the repetition pattern
        const pattern = this.repetitionValidator.parseRepetition(activity.repetition);
        const baseFrequency = pattern.frequency; // 'weekly' or 'every-two-week'
        const selectedDays = pattern.days; // array of days ['mon', 'thu', etc]
        const new_series_id = Date.now();
        // Generate dates based on pattern
        let currentDate = startDate;
        while (currentDate.isSame(endDate, 'day') || currentDate.isBefore(endDate, 'day')) {
            // For each week/biweek, check the selected days
            for (const day of selectedDays) {
                const dayNum = this.getDayNumber(day);
                const targetDate = currentDate.day(dayNum);

                // Skip if date is in the past or before start date
                if (targetDate.isBefore(currentDateTime, 'day') ||
                    targetDate.isBefore(startDate, 'day')) {
                    continue;
                }

                // Skip if date is after end date
                if (targetDate.isAfter(endDate, 'day')) {
                    continue;
                }

                const newAct = {
                    ...activity,
                    end_date: originalActivity.end_date,
                    series_id: new_series_id,
                    date: targetDate.format('YYYY-MM-DD'),
                    start_time: targetDate.format('YYYY-MM-DD') + activity.start_time.substring(10),
                    end_time: targetDate.format('YYYY-MM-DD') + activity.end_time.substring(10)
                };

                const newId = await this.activityDao.addActivity(newAct);
                newActivities.push({ ...newAct, id: newId });
            }

            // Move to next week or bi-week
            currentDate = currentDate.add(baseFrequency === 'weekly' ? 1 : 2, 'week');
        }

        return {
            message: `Updated ${newActivities.length} activities with custom pattern`,
            updatedActivities: newActivities
        };
    }



    async handleDailyEdit(activity, originalActivity, editOption, dayOffset, currentDateTime) {
        const activitiesToUpdate = await this.getActivitiesToDelete(originalActivity, editOption, currentDateTime, activity);
        await Promise.all(activitiesToUpdate.map(a => this.activityDao.deleteActivity(a.id)));

        // Generate new daily activities
        const newActivities = [];

        // Get all related activities to find the earliest date after current
        const relatedActivities = await this.activityDao.getRelatedActivities(
            originalActivity.idUser,
            currentDateTime.format('YYYY-MM-DD'),
            originalActivity
        );

        // Determine start date based on editOption and dayOffset
        let startDate;
        if (editOption === 'all' && relatedActivities.length > 0) {
            // Use earliest future date and apply offset
            startDate = dayjs(relatedActivities[0].date).add(dayOffset, 'day');
            // If new start date is in the past, find next valid date
            if (startDate.isBefore(currentDateTime, 'day')) {
                startDate = currentDateTime;
            }
        } else {
            startDate = dayjs(activity.date);
        }

        // Adjust end date if start date has shifted
        let endDate;
        if (originalActivity.end_date) {
            endDate = dayjs(originalActivity.end_date).add(dayOffset, 'day');
            // Ensure end date is not before start date
            if (endDate.isBefore(startDate, 'day')) {
                endDate = startDate.add(1, 'year');
            }
        } else {
            endDate = startDate.add(1, 'year');
        }
        const new_series_id = editOption == 'all' ? originalActivity.series_id : Date.now();
        let currentDate = startDate;
        while (currentDate.isSame(endDate, 'day') || currentDate.isBefore(endDate, 'day')) {
            if (currentDate.isBefore(currentDateTime, 'day')) {
                currentDate = currentDate.add(1, 'day');
                continue;
            }

            const newAct = {
                ...activity,
                series_id: new_series_id,
                date: currentDate.format('YYYY-MM-DD'),
                start_time: currentDate.format('YYYY-MM-DD') + activity.start_time.substring(10),
                end_time: currentDate.format('YYYY-MM-DD') + activity.end_time.substring(10)
            };
            const newId = await this.activityDao.addActivity(newAct);
            newActivities.push({ ...newAct, id: newId });

            currentDate = currentDate.add(1, 'day');
        }

        return {
            message: `Updated ${newActivities.length} daily activities`,
            updatedActivities: newActivities
        };
    }

    async handleNonCustomEdit(activity, originalActivity, editOption, dayOffset, currentDateTime) {
        // Check if this is a custom pattern (with specific days)
        const pattern = this.repetitionValidator.parseRepetition(activity.repetition);
        if (pattern.days && pattern.days.length > 0) {
            return this.handleCustomPatternEdit(activity, originalActivity, editOption, dayOffset, currentDateTime);
        }

        const new_series_id = editOption === 'all' ? originalActivity.series_id : Date.now();
        const activitiesToUpdate = await this.getActivitiesToDelete(originalActivity, editOption, currentDateTime, activity);
        const updatedActivities = [];
        for (const act of activitiesToUpdate) {
            const actDate = dayjs(act.date);
            const newDate = actDate.add(dayOffset, 'day');
            if (newDate.isBefore(currentDateTime, 'day')) continue;

            const updatedAct = {
                ...activity,
                series_id: new_series_id,
                id: act.id,
                date: newDate.format('YYYY-MM-DD'),
                start_time: `${newDate.format('YYYY-MM-DD')}T${dayjs(activity.start_time).format('HH:mm:ss')}`,
                end_time: `${newDate.format('YYYY-MM-DD')}T${dayjs(activity.end_time).format('HH:mm:ss')}`
            };

            await this.activityDao.editActivity(updatedAct);
            updatedActivities.push(updatedAct);
        }

        return {
            message: `Shifted ${updatedActivities.length} activities by ${dayOffset} days`,
            updatedActivities
        };
    }

    async handleSingleEdit(activity, originalActivity) {
        // If repetition hasn't changed, detach from series and remove end_date
        if (activity.repetition === 'never') {
            activity.series_id = null;
            activity.end_date = null;
        }

        if (activity.repetition === originalActivity.repetition) {
            activity.repetition = 'never'
            activity.series_id = null;
            activity.end_date = null;
        }
        await this.activityDao.editActivity(activity);
        return {
            message: 'Single activity updated',
            updatedActivity: activity
        };
    }

    async getActivitiesToDelete(originalActivity, editOption, currentDateTime, activity) {
        const activities = await this.activityDao.getRelatedActivities(
            originalActivity.idUser,
            currentDateTime.format('YYYY-MM-DD'),
            originalActivity
        );
        if (editOption === 'single') {
            return activities.filter(a => a.id === originalActivity.id);
        }

        if (editOption === 'from-this') {
            return activities.filter(a => {
                const actDate = dayjs(a.date);
                return actDate.isSame(activity.date, 'day') || actDate.isAfter(originalActivity.date, 'day');
            });
        }

        return activities; // For 'all' option
    }




    async deleteActivity(id) {
        try {
            const result = await this.activityDao.deleteActivity(id);
            if (result.changes === 0) {
                throw new Error('Activity not found');
            }
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async getActivityByDate(date, idUser) {
        try {
            return await this.activityDao.getActivityByDate(date, idUser);
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async getActivityById(id) {
        try {
            return await this.activityDao.getActivityById(id);
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }


    async getActivitiesByDateRange(startDate, endDate, idUser) {
        try {
            return await this.activityDao.getActivitiesByDateRange(startDate, endDate, idUser);
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async getCurrentActivity(iduser) {
        try {
            const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
            const activity = await this.activityDao.getCurrentActivity(iduser);
            return activity ? activity : null;
        } catch (error) {
            console.error('Error fetching current activity:', error);
            throw error;
        }
    }

    async getNextActivity(iduser) {
        try {
            const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
            const activity = await this.activityDao.getNextActivity(iduser, now);
            return activity ? activity : null;
        } catch (error) {
            console.error('Error fetching next activity:', error);
            throw error;
        }
    }

}

export default ActivityController;