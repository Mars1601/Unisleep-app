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
    
            // Gestione fromDate per l'opzione 'from-this'
            if (deleteOption === 'from-this') {
                if (!fromDate) {
                    throw new Error('fromDate is required for from-this option');
                }
                // Verifica che fromDate corrisponda alla data dell'attività
                if (fromDate !== activity.date) {
                    throw new Error('The fromDate must match the activity date');
                }
                startDate = dayjs(fromDate);
                if (startDate.isBefore(currentDate)) {
                    throw new Error('Cannot delete activities from past dates');
                }
            }
    
            // Gestione delle diverse opzioni di cancellazione
            let deletionStartDate;
            switch (deleteOption) {
                case 'week':
                    deletionStartDate = startDate;
                    // Non cerchiamo oltre una settimana o oltre end_date
                    activity.end_date = dayjs.min(
                        dayjs(startDate).add(1, 'week'),
                        dayjs(activity.end_date)
                    ).format('YYYY-MM-DD');
                    break;
                case 'month':
                    deletionStartDate = startDate;
                    // Non cerchiamo oltre un mese o oltre end_date
                    activity.end_date = dayjs.min(
                        dayjs(startDate).add(1, 'month'),
                        dayjs(activity.end_date)
                    ).format('YYYY-MM-DD');
                    break;
                case 'from-this':
                    deletionStartDate = startDate;
                    break;
                case 'all':
                default:
                    deletionStartDate = currentDate;
                    break;
            }
    
            // Get related activities
            const relatedActivities = await this.activityDao.getRelatedActivities(
                activity.idUser,
                deletionStartDate.format('YYYY-MM-DD'),
                activity
            );
    
            // Delete activities
            const deletedActivities = [];
            for (const relatedActivity of relatedActivities) {
                const activityDate = dayjs(relatedActivity.date);
                
                // Verifichiamo che l'attività sia nel futuro e dopo startDate
                if (activityDate.isAfter(currentDate) && 
                    (activityDate.isAfter(deletionStartDate) || activityDate.isSame(deletionStartDate, 'day'))) {
                    await this.activityDao.deleteActivity(relatedActivity.id);
                    deletedActivities.push(relatedActivity);
                }
            }
    
            return {
                message: `Deleted ${deletedActivities.length} activities`,
                deletedActivities: deletedActivities,
                deleteOption,
                startDate: deletionStartDate.format('YYYY-MM-DD'),
                endDate: activity.end_date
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
    
            const currentDateTime = dayjs();
            const activityDate = dayjs(activity.date);
            const startTime = dayjs(activity.start_time);
            const endTime = dayjs(activity.end_time);
    
            // Validazioni temporali
            if (activityDate.isSame(currentDateTime, 'day') && startTime.isBefore(currentDateTime)) {
                throw new Error('Cannot edit activities to start before current time.');
            } else if (activityDate.isBefore(currentDateTime, 'day')) {
                throw new Error('Cannot edit activities for past dates.');
            }
    
            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }
    
            // Single activity edit
            if (editOption === 'single') {
                if (originalActivity.repetition !== 'never') {
                    activity.repetition = 'never';
                    activity.series_id = null;
                    activity.end_date = null;
                }
                await this.activityDao.editActivity(activity);
                return {
                    message: 'Activity updated successfully and detached from series',
                    updatedActivity: activity
                };
            }
    
            // Check if activity is part of a series
            if (!originalActivity.series_id) {
                throw new Error('Activity is not part of a series');
            }
    
            // Get all activities in the original series
            const seriesActivities = await this.activityDao.getRelatedActivities(
                originalActivity.idUser,
                currentDateTime.format('YYYY-MM-DD'),
                originalActivity
            );
    
            // Get time differences for the update
            const startHour = startTime.hour();
            const startMinute = startTime.minute();
            const endHour = endTime.hour();
            const endMinute = endTime.minute();
            
            if (editOption === 'from-this') {
                const fromDate = activityDate.format('YYYY-MM-DD');
                const isPatternChanged = originalActivity.repetition !== activity.repetition;
    
                if (isPatternChanged) {
                    // Create new series with new pattern
                    const newSeriesId = Date.now();
                    activity.series_id = newSeriesId;
                    activity.end_date = activity.end_date || dayjs(activity.date).add(1, 'year').format('YYYY-MM-DD');
    
                    // Delete future activities from original series
                    const activitiesToDelete = seriesActivities.filter(a => {
                        const activityDate = dayjs(a.date);
                        const compareDate = dayjs(fromDate);
                        return activityDate.isAfter(compareDate) || activityDate.isSame(compareDate, 'day');
                    });
                    for (const act of activitiesToDelete) {
                        await this.activityDao.deleteActivity(act.id);
                    }
    
                    // Generate new dates with new pattern
                    const newDates = this.generateDates(activity);
                    const addedActivities = [];
    
                    for (const date of newDates) {
                        const newAct = { ...activity };
                        newAct.date = date.format('YYYY-MM-DD');
                        newAct.start_time = date.hour(startHour).minute(startMinute).format('YYYY-MM-DDTHH:mm:ss');
                        newAct.end_time = date.hour(endHour).minute(endMinute).format('YYYY-MM-DDTHH:mm:ss');
                        const newId = await this.activityDao.addActivity(newAct);
                        newAct.id = newId;
                        addedActivities.push(newAct);
                    }
    
                    return {
                        message: `Created new series starting from ${fromDate}`,
                        addedActivities
                    };
                } else {
                    // Update future activities in existing series
                    const activitiesToUpdate = seriesActivities.filter(a => {
                        const activityDate = dayjs(a.date);
                        const compareDate = dayjs(fromDate);
                        return activityDate.isAfter(compareDate) || activityDate.isSame(compareDate, 'day');
                    });
                    for (const act of activitiesToUpdate) {
                        const actDate = dayjs(act.date);
                        const updatedAct = {
                            ...activity,
                            id: act.id,
                            date: act.date,
                            start_time: actDate.hour(startHour).minute(startMinute).format('YYYY-MM-DDTHH:mm:ss'),
                            end_time: actDate.hour(endHour).minute(endMinute).format('YYYY-MM-DDTHH:mm:ss'),
                            series_id: originalActivity.series_id
                        };
                        await this.activityDao.editActivity(updatedAct);
                    }
                    return {
                        message: `Updated future activities in existing series from ${fromDate}`
                    };
                }
            }
    
            // Edit all activities in series
            if (editOption === 'all') {
                const isPatternChanged = originalActivity.repetition !== activity.repetition;
    
                if (isPatternChanged) {
                    // Create new series with new pattern
                    const newSeriesId = Date.now();
                    activity.series_id = newSeriesId;
                    activity.end_date = activity.end_date || dayjs(activity.date).add(1, 'year').format('YYYY-MM-DD');
    
                    // Delete all activities in original series
                    for (const act of seriesActivities) {
                        await this.activityDao.deleteActivity(act.id);
                    }
    
                    // Generate new dates with new pattern
                    const newDates = this.generateDates(activity);
                    const addedActivities = [];
    
                    for (const date of newDates) {
                        const newAct = { ...activity };
                        newAct.date = date.format('YYYY-MM-DD');
                        newAct.start_time = date.hour(startHour).minute(startMinute).format('YYYY-MM-DDTHH:mm:ss');
                        newAct.end_time = date.hour(endHour).minute(endMinute).format('YYYY-MM-DDTHH:mm:ss');
                        const newId = await this.activityDao.addActivity(newAct);
                        newAct.id = newId;
                        addedActivities.push(newAct);
                    }
    
                    return {
                        message: 'Replaced all activities with new series',
                        addedActivities
                    };
                } else {
                    // Update all activities in existing series
                    for (const act of seriesActivities) {
                        const actDate = dayjs(act.date);
                        const updatedAct = {
                            ...activity,
                            id: act.id,
                            date: act.date,
                            start_time: actDate.hour(startHour).minute(startMinute).format('YYYY-MM-DDTHH:mm:ss'),
                            end_time: actDate.hour(endHour).minute(endMinute).format('YYYY-MM-DDTHH:mm:ss'),
                            series_id: originalActivity.series_id
                        };
                        await this.activityDao.editActivity(updatedAct);
                    }
                    return {
                        message: 'Updated all activities in the existing series'
                    };
                }
            }
    
            throw new Error('Invalid edit option');
        } catch (err) {
            console.error(err);
            throw err;
        }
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


}

export default ActivityController;