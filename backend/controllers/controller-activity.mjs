import dayjs from 'dayjs';
import ActivityDao from '../dao/dao-activity.mjs';

class ActivityController {
    constructor() {
        this.activityDao = new ActivityDao();
    }

    async addActivity(activity) {
        try {
            const currentDate = dayjs().format('YYYY/MM/DD');
            const activityDate = dayjs(activity.date).format('YYYY/MM/DD');
            const startTime = dayjs(activity.start_time, 'HH:mm');
            const endTime = dayjs(activity.end_time, 'HH:mm');

            if (activityDate < currentDate) {
                throw new Error('Cannot add activities for past dates.');
            }

            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }

            const activities = await this.activityDao.getActivityByDate(activity.date, activity.idUser);
            for (const existingActivity of activities) {
                const existingStartTime = dayjs(existingActivity.start_time, 'HH:mm');
                const existingEndTime = dayjs(existingActivity.end_time, 'HH:mm');
                if (startTime.isBefore(existingEndTime) && endTime.isAfter(existingStartTime)) {
                    throw new Error('Activity times overlap with an existing activity.');
                }
            }
            const newActivityId = await this.activityDao.addActivity(activity);
            activity.id = newActivityId;
            return activity;
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                console.log(err);
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async editActivity(activity) {
        try {
            const currentDate = dayjs().format('YYYY/MM/DD');
            const activityDate = dayjs(activity.date).format('YYYY/MM/DD');
            const startTime = dayjs(activity.start_time, 'HH:mm');
            const endTime = dayjs(activity.end_time, 'HH:mm');

            if (activityDate < currentDate) {
                throw new Error('Cannot edit activities for past dates.');
            }

            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }

            // Check for overlapping activities excluding the current activity
            const activities = await this.activityDao.getActivityByDate(activity.date, activity.idUser);
            const overlappingActivity = activities.find(existingActivity => {
                if (existingActivity.id === parseInt(activity.id)) {
                    return false; // Skip the current activity
                }
                const existingStartTime = dayjs(existingActivity.start_time, 'HH:mm');
                const existingEndTime = dayjs(existingActivity.end_time, 'HH:mm');
                return startTime.isBefore(existingEndTime) && endTime.isAfter(existingStartTime);
            });

            if (overlappingActivity) {
                throw new Error('Activity times overlap with an existing activity.');
            }
            const result = await this.activityDao.editActivity(activity);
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