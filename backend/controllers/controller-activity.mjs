import dayjs from 'dayjs';
import ActivityDao from '../dao/dao-activity.mjs';
import RepetitionValidator from '../components/RepetitionValidator.mjs';
class ActivityController {
    constructor() {
        this.activityDao = new ActivityDao();
        this.repetitionValidator = new RepetitionValidator();
    }

    async getRelatedActivityIds(activity) {
        // Ottiene gli ID di tutte le attività correlate
        const pattern = this.repetitionValidator.parseRepetition(activity.repetition);
        const endDate = dayjs().add(1, 'year');
        const relatedActivities = await this.activityDao.getRelatedActivities(
            activity.idUser,
            pattern,
            dayjs().format('YYYY-MM-DD'),
            endDate.format('YYYY-MM-DD')
        );
        return relatedActivities.map(act => act.id);
    }


    async checkTimeConflicts(date, startTime, endTime, userId, excludeIds = []) {
        const existingActivities = await this.activityDao.getActivityByDate(date, userId);
        return existingActivities.some(existing => {
            // Se l'attività è nella lista di quelle da escludere, la saltiamo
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

    generateDates(activity, numberOfOccurrences = 52) {
        const dates = [];
        const startDate = dayjs(activity.date);
        const pattern = this.repetitionValidator.parseRepetition(activity.repetition);
        
        switch(pattern.frequency) {
            case 'daily':
                for(let i = 0; i < 30; i++) {
                    dates.push(startDate.add(i, 'day'));
                }
                break;
            
            case 'weekly':
                for(let i = 0; i < numberOfOccurrences; i++) {
                    const weekStart = startDate.add(i, 'week');
                    if (pattern.days.length > 0) {
                        pattern.days.forEach(day => {
                            const dayNum = this.getDayNumber(day);
                            const date = weekStart.day(dayNum);
                            if(date.isAfter(startDate) || date.isSame(startDate, 'day')) {
                                dates.push(date);
                            }
                        });
                    } else {
                        dates.push(weekStart);
                    }
                }
                break;
            
            case 'every-two-week':
                for(let i = 0; i < numberOfOccurrences/2; i++) {
                    const weekStart = startDate.add(i*2, 'week');
                    if (pattern.days.length > 0) {
                        pattern.days.forEach(day => {
                            const dayNum = this.getDayNumber(day);
                            const date = weekStart.day(dayNum);
                            if(date.isAfter(startDate) || date.isSame(startDate, 'day')) {
                                dates.push(date);
                            }
                        });
                    } else {
                        dates.push(weekStart);
                    }
                }
                break;
            
            case 'monthly':
                for(let i = 0; i < 12; i++) {
                    dates.push(startDate.add(i, 'month'));
                }
                break;
            
            default:
                dates.push(startDate);
        }
        
        return dates;
    }

    async addActivity(activity) {
        try {
            // Validate repetition format
            this.repetitionValidator.validate(activity.repetition);
    
            const currentDate = dayjs().format('YYYY-MM-DD');
            const activityDate = dayjs(activity.date).format('YYYY-MM-DD');
            
            if (activityDate < currentDate) {
                throw new Error('Cannot add activities for past dates.');
            }
    
            // Parse original times to get hour and minute
            const originalStartTime = dayjs(activity.start_time);
            const originalEndTime = dayjs(activity.end_time);
            
            // Extract hours and minutes
            const startHour = originalStartTime.hour();
            const startMinute = originalStartTime.minute();
            const endHour = originalEndTime.hour();
            const endMinute = originalEndTime.minute();
    
            if (originalStartTime.isAfter(originalEndTime)) {
                throw new Error('Start time must be before end time.');
            }
    
            // If it's a one-time activity
            if (activity.repetition === 'never') {
                // Check for conflicts
                const hasConflict = await this.checkTimeConflicts(
                    activity.date,
                    originalStartTime,
                    originalEndTime,
                    activity.idUser
                );
    
                if (hasConflict) {
                    throw new Error('Activity conflicts with existing activities');
                }
    
                const newActivityId = await this.activityDao.addActivity(activity);
                activity.id = newActivityId;
                return [activity];
            }
    
            // Generate all future dates for repeated activities
            const dates = this.generateDates(activity);
    
            // Pre-check all potential conflicts
            const conflicts = await this.preCheckAllConflicts(
                dates,
                startHour,
                startMinute,
                endHour,
                endMinute,
                activity.idUser
            );
    
            // If there are any conflicts, throw an error with details
            if (conflicts.length > 0) {
                throw new Error(JSON.stringify({
                    message: 'Activity conflicts with existing activities',
                    conflicts: conflicts
                }));
            }
    
            // If no conflicts, proceed with creating all activities
            const addedActivities = [];
            for (const date of dates) {
                const newActivity = {...activity};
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
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            
            // Se l'errore contiene informazioni sui conflitti, lo rimandiamo come oggetto strutturato
            try {
                const conflictError = JSON.parse(err.message);
                if (conflictError.conflicts) {
                    throw {
                        message: conflictError.message,
                        conflicts: conflictError.conflicts
                    };
                }
            } catch {
                // Se non è un errore JSON, rimandiamo l'errore originale
                throw err;
            }
        }
    }

    async deleteRepeatedActivities(activityId, deleteOption = 'all', fromDate = null) {
        try {
            const activity = await this.activityDao.getActivityById(activityId);
            if (!activity) {
                throw new Error('Activity not found');
            }
    
            const currentDate = dayjs().format('YYYY-MM-DD');
            const pattern = this.repetitionValidator.parseRepetition(activity.repetition);
            
            let startDate = dayjs(currentDate);
            let endDate;
    
            // Se viene specificato fromDate, verifichiamo che corrisponda alla data dell'attività
            if (fromDate) {
                const activityDate = dayjs(activity.date).format('YYYY-MM-DD');
                if (fromDate !== activityDate) {
                    throw new Error('The fromDate must match the activity date');
                }
                
                startDate = dayjs(fromDate);
                if (startDate.isBefore(currentDate)) {
                    throw new Error('Cannot delete activities from past dates');
                }
            }
    
            switch(deleteOption) {
                case 'week':
                    endDate = startDate.add(1, 'week');
                    break;
                case 'month':
                    endDate = startDate.add(1, 'month');
                    break;
                case 'from-this':
                    // Se l'opzione è 'from-this', il fromDate è obbligatorio
                    if (!fromDate) {
                        throw new Error('fromDate is required for from-this option');
                    }
                    endDate = startDate.add(1, 'year');
                    break;
                case 'all':
                default:
                    endDate = startDate.add(1, 'year');
                    // Per 'all', usiamo sempre la data corrente come startDate
                    startDate = dayjs(currentDate);
            }
    
            // Get all related activities based on pattern
            const relatedActivities = await this.activityDao.getRelatedActivities(
                activity.idUser,
                pattern,
                startDate.format('YYYY-MM-DD'),
                endDate.format('YYYY-MM-DD')
            );
    
            // Delete activities
            const deletedActivities = [];
            for (const relatedActivity of relatedActivities) {
                const activityDate = dayjs(relatedActivity.date);
                // Verifichiamo che l'attività sia nel futuro e dopo startDate
                if (activityDate.isAfter(currentDate) && 
                    (activityDate.isAfter(startDate) || activityDate.isSame(startDate, 'day'))) {
                    await this.activityDao.deleteActivity(relatedActivity.id);
                    deletedActivities.push(relatedActivity);
                }
            }
    
            return {
                message: `Deleted ${deletedActivities.length} activities`,
                deletedActivities: deletedActivities,
                deleteOption,
                startDate: startDate.format('YYYY-MM-DD'),
                endDate: endDate.format('YYYY-MM-DD')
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
            // Verifica che l'attività esista
            const originalActivity = await this.activityDao.getActivityById(activity.id);
            if (!originalActivity) {
                throw new Error('Activity not found');
            }
    
            const currentDate = dayjs().format('YYYY-MM-DD');
            const activityDate = dayjs(activity.date).format('YYYY-MM-DD');
            
            if (activityDate < currentDate) {
                throw new Error('Cannot edit activities for past dates.');
            }
    
            // Validate times
            const startTime = dayjs(activity.start_time);
            const endTime = dayjs(activity.end_time);
            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }
    
            // Extract time components for conflict checking
            const startHour = startTime.hour();
            const startMinute = startTime.minute();
            const endHour = endTime.hour();
            const endMinute = endTime.minute();
    
            if (editOption === 'all' && originalActivity.repetition !== 'never') {
                // Se il pattern di ripetizione è cambiato
                const isPatternChanged = originalActivity.repetition !== activity.repetition;
    
                if (isPatternChanged) {
                    // Otteniamo gli ID delle attività correlate da escludere dai controlli
                    const relatedIds = await this.getRelatedActivityIds(originalActivity);
                    
                    // Generiamo le nuove date basate sul nuovo pattern
                    activity.date = originalActivity.date;
                    const newDates = this.generateDates(activity);
    
                    // Pre-check conflicts escludendo le attività correlate
                    const conflicts = await this.preCheckAllConflicts(
                        newDates,
                        startHour,
                        startMinute,
                        endHour,
                        endMinute,
                        activity.idUser,
                        relatedIds
                    );
    
                    if (conflicts.length > 0) {
                        throw new Error(JSON.stringify({
                            message: 'New repetition pattern would create conflicts',
                            conflicts: conflicts
                        }));
                    }
    
                    // Elimina le vecchie attività future
                    const pattern = this.repetitionValidator.parseRepetition(originalActivity.repetition);
                    const endDate = dayjs(currentDate).add(1, 'year');
                    const oldActivities = await this.activityDao.getRelatedActivities(
                        activity.idUser,
                        pattern,
                        currentDate,
                        endDate.format('YYYY-MM-DD')
                    );
    
                    for (const oldActivity of oldActivities) {
                        if (dayjs(oldActivity.date).isAfter(currentDate)) {
                            await this.activityDao.deleteActivity(oldActivity.id);
                        }
                    }
    
                    // Crea le nuove attività
                    const addedActivities = [];
                    for (const date of newDates) {
                        const newActivity = {...activity};
                        newActivity.id = null; // Reset ID for new activity
                        
                        const dateStr = date.format('YYYY-MM-DD');
                        newActivity.date = dateStr;
                        newActivity.start_time = date.hour(startHour).minute(startMinute).format('YYYY-MM-DDTHH:mm:ss');
                        newActivity.end_time = date.hour(endHour).minute(endMinute).format('YYYY-MM-DDTHH:mm:ss');
    
                        const newActivityId = await this.activityDao.addActivity(newActivity);
                        newActivity.id = newActivityId;
                        addedActivities.push(newActivity);
                    }
    
                    return {
                        message: `Updated repetition pattern. Deleted ${oldActivities.length} old activities and created ${addedActivities.length} new activities`,
                        deletedActivities: oldActivities,
                        addedActivities: addedActivities
                    };
                } else {
                    // Se il pattern non è cambiato
                    const pattern = this.repetitionValidator.parseRepetition(originalActivity.repetition);
                    const endDate = dayjs(currentDate).add(1, 'year');
                    
                    // Get all related future activities
                    const relatedActivities = await this.activityDao.getRelatedActivities(
                        activity.idUser,
                        pattern,
                        currentDate,
                        endDate.format('YYYY-MM-DD')
                    );
    
                    // Otteniamo gli ID delle attività correlate
                    const relatedIds = relatedActivities.map(act => act.id);
    
                    // Pre-check conflicts escludendo le attività correlate
                    const conflicts = await this.preCheckAllConflicts(
                        relatedActivities.map(act => dayjs(act.date)),
                        startHour,
                        startMinute,
                        endHour,
                        endMinute,
                        activity.idUser,
                        relatedIds
                    );
    
                    if (conflicts.length > 0) {
                        throw new Error(JSON.stringify({
                            message: 'Activity updates would create conflicts',
                            conflicts: conflicts
                        }));
                    }
    
                    // Update all future activities
                    const updatedActivities = [];
                    for (const relatedActivity of relatedActivities) {
                        if (dayjs(relatedActivity.date).isAfter(currentDate) || 
                            dayjs(relatedActivity.date).isSame(currentDate, 'day')) {
                            
                            const updatedActivity = {...activity};
                            updatedActivity.id = relatedActivity.id;
                            updatedActivity.date = relatedActivity.date;
                            
                            const activityDate = dayjs(relatedActivity.date);
                            updatedActivity.start_time = activityDate
                                .hour(startHour)
                                .minute(startMinute)
                                .format('YYYY-MM-DDTHH:mm:ss');
                            updatedActivity.end_time = activityDate
                                .hour(endHour)
                                .minute(endMinute)
                                .format('YYYY-MM-DDTHH:mm:ss');
    
                            await this.activityDao.editActivity(updatedActivity);
                            updatedActivities.push(updatedActivity);
                        }
                    }
    
                    return {
                        message: `Updated ${updatedActivities.length} activities`,
                        updatedActivities
                    };
                }
            } else {
                // Modifica singola attività
                // Se è un'attività ricorrente, otteniamo gli ID correlati da escludere
                let excludeIds = [];
                if (originalActivity.repetition !== 'never') {
                    excludeIds = await this.getRelatedActivityIds(originalActivity);
                }
    
                // Check for conflicts with other activities, escludendo quelle correlate
                const existingActivities = await this.activityDao.getActivityByDate(activity.date, activity.idUser);
                const hasConflict = existingActivities.some(existing => {
                    if (excludeIds.includes(existing.id)) {
                        return false; // Skip related activities
                    }
                    const existingStart = dayjs(existing.start_time);
                    const existingEnd = dayjs(existing.end_time);
                    return startTime.isBefore(existingEnd) && endTime.isAfter(existingStart);
                });
    
                if (hasConflict) {
                    throw new Error('Activity time overlaps with an existing activity.');
                }
    
                // Update the single activity
                const result = await this.activityDao.editActivity(activity);
                if (result.changes === 0) {
                    throw new Error('Activity not found');
                }
    
                return {
                    message: 'Activity updated successfully',
                    updatedActivity: activity
                };
            }
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
    
            // Se l'errore contiene informazioni sui conflitti, lo rimandiamo come oggetto strutturato
            try {
                const conflictError = JSON.parse(err.message);
                if (conflictError.conflicts) {
                    throw {
                        message: conflictError.message,
                        conflicts: conflictError.conflicts
                    };
                }
            } catch {
                // Se non è un errore JSON, rimandiamo l'errore originale
                throw err;
            }
        }
    }

    async deleteActivity(id) {
        try {
            const result =  await this.activityDao.deleteActivity(id);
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