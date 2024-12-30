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
            const startTime = dayjs(activity.start_time, 'HH:mm:ss');
            const endTime = dayjs(activity.end_time, 'HH:mm:ss');

            if (activityDate < currentDate) {
                throw new Error('Cannot add activities for past dates.');
            }

            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }

            const activities = await this.activityDao.getActivityByDate(activity.date, activity.idUser);
            for (const existingActivity of activities) {
                const existingStartTime = dayjs(existingActivity.start_time, 'HH:mm:ss');
                const existingEndTime = dayjs(existingActivity.end_time, 'HH:mm:ss');
                if (startTime.isBefore(existingEndTime) && endTime.isAfter(existingStartTime)) {
                    throw new Error('Activity times overlap with an existing activity.');
                }
            }
            const newActivityId = await this.activityDao.addActivity(activity);
            return { id: newActivityId, ...activity };
        } catch (err) {
            console.error(err);
            if (err.message.includes('SQLITE_ERROR')) {
                throw new Error('Database error');
            }
            throw err;
        }
    }

    async editActivity(activity) {
        try {
            const currentDate = dayjs().format('YYYY/MM/DD');
            const activityDate = dayjs(activity.date).format('YYYY/MM/DD');
            const startTime = dayjs(activity.start_time, 'HH:mm:ss');
            const endTime = dayjs(activity.end_time, 'HH:mm:ss');

            if (activityDate < currentDate) {
                throw new Error('Cannot edit activities for past dates.');
            }

            if (startTime.isAfter(endTime)) {
                throw new Error('Start time must be before end time.');
            }

            const activities = await this.activityDao.getActivityByDate(activity.date, activity.idUser);
            for (const existingActivity of activities) {
                if (existingActivity.id !== activity.id) {
                    const existingStartTime = dayjs(existingActivity.start_time, 'HH:mm:ss');
                    const existingEndTime = dayjs(existingActivity.end_time, 'HH:mm:ss');
                    if (startTime.isBefore(existingEndTime) && endTime.isAfter(existingStartTime)) {
                        throw new Error('Activity times overlap with an existing activity.');
                    }
                }
            }

            return await this.activityDao.editActivity(activity);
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
            return await this.activityDao.deleteActivity(id);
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


}

export default ActivityController;