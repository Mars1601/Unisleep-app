import dayjs from 'dayjs';
import SuggestedActivity from '../components/suggested_activity.mjs';
import SuggestedActivityDAO from '../dao/dao-suggested_activity.mjs';
import ActivityDao from '../dao/dao-activity.mjs';

class SuggestedActivityController {
    async createRoutine(userid) {
        try {
            const activityDao = new ActivityDao();
            const suggestedActivityDAO = new SuggestedActivityDAO();  
            const today = dayjs().format('YYYY/MM/DD');
            const yesterday = dayjs().subtract(1, 'day').format('YYYY/MM/DD');

            const todaySuggestedActivities = await suggestedActivityDAO.getSuggestedActivityByDate(userid, today);
            if (todaySuggestedActivities.length > 0) {
                throw new Error("A suggested activity already exists for today. Creation of new activities is not allowed.");
            }
    
            // Step 1: Recover today's activities and yesterday's suggested activities
            const activities = await activityDao.getActivityByDate(today, userid);
            const yesterdaySuggestedActivities = await suggestedActivityDAO.getSuggestedActivityByDate(userid, yesterday);

            if (yesterdaySuggestedActivities.length === 0) {
                // Default case: no suggested activities for yesterday
                const defaultSleepHours = 7.5;
                let wakeUpTime = dayjs(`${dayjs().format('YYYY-MM-DD')}T08:00`);
                
                const nextDayActivities = await activityDao.getActivityByDate(dayjs(today).add(1, 'day').format('YYYY/MM/DD'), userid);

                if (nextDayActivities.length > 0) {
                    const firstActivity = nextDayActivities.reduce((earliest, activity) => {
                        const activityStartTime = dayjs(activity.start_time, 'HH:mm');
                        return activityStartTime.isBefore(earliest) ? activityStartTime : earliest;
                    }, dayjs('23:59', 'HH:mm'));
    
                    if (firstActivity.diff(wakeUpTime, 'minute') < 60) {
                        wakeUpTime = firstActivity.subtract(60, 'minute');
                    }
                }
    
                let suggestedBedtime = wakeUpTime.subtract(defaultSleepHours, 'hour');
                if (!suggestedBedtime.isValid()) {
                    suggestedBedtime = dayjs('22:00', 'HH:mm');
                }
    
                const newSuggestedSleepingTime = {
                    category: "sleeping_time",
                    userid: userid,
                    date: today,
                    start_time: suggestedBedtime.format('YYYY-MM-DDTHH:mm:ss'),
                    end_time: wakeUpTime.format('YYYY-MM-DDTHH:mm:ss'),
                    check: null,
                };
    
                await suggestedActivityDAO.addSuggestedActivity(newSuggestedSleepingTime);
                return;
            }
    
            // Step 2: Calculate sleeping hours
            const sleepingHours = yesterdaySuggestedActivities
            .filter(activity => ['sleeping_time', 'power_nap'].includes(activity.category))
            .reduce((total, activity) => {
            if (activity.check === 'no') return total;
                const startTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');
                const endTime = dayjs(activity.end_time, 'YYYY-MM-DDTHH:mm:ss');
                return total + endTime.diff(startTime, 'hour', true);
            }, 0);
    
            // Step 3: Analyze routine
            const analyzeRoutine = (activities) => {
                return activities.reduce((acc, activity) => {
                    const duration = dayjs(`${activity.date}T${activity.end_time}`).diff(
                        dayjs(`${activity.date}T${activity.start_time}`),
                        'minute'
                    );
                    acc[activity.category] = (acc[activity.category] || 0) + duration;
                    return acc;
                }, {});
            };
    
            const routineToday = analyzeRoutine(activities);
    
            // Step 4: Calculate sleep score
            let sleepScore = 100;
            if (sleepingHours < 6) {
                sleepScore -= (6 - sleepingHours) * 10; 
            }
            if (routineToday['sport'] > 120) {
                sleepScore -= 10;
            }
            if (routineToday['study'] > 180) {
                sleepScore -= 10; 
            }
            if (routineToday['lecture'] > 300) {
                sleepScore -= 10;
            }
            if (routineToday['leisure'] > 120) {
                sleepScore -= 5;
            }
            sleepScore = Math.max(0, sleepScore);
    
            // Step 5: Decide suggested sleeping time
            const defaultSleepHours = 7.5;
            let suggestedSleepHours = defaultSleepHours;
            if (sleepScore < 50) {
                suggestedSleepHours += 1; 
            } else if (sleepScore > 75) {
                suggestedSleepHours -= 0.5;
            }
    
            const nextDayActivities = await activityDao.getActivityByDate(dayjs(today).add(1, 'day').format('YYYY/MM/DD'), userid);
            let wakeUpTime = dayjs('08:00', 'YYYY-MM-DDTHH:mm:ss');
            if (nextDayActivities.length > 0) {
                const firstActivity = nextDayActivities.reduce((earliest, activity) => {
                    const activityStartTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');
                    return activityStartTime.isBefore(earliest) ? activityStartTime : earliest;
                }, dayjs('23:59', 'YYYY-MM-DDTHH:mm:ss'));
    
                if (firstActivity.diff(wakeUpTime, 'minute') < 60) {
                    wakeUpTime = firstActivity.subtract(60, 'minute');
                }
            }
    
            let suggestedBedtime = wakeUpTime.subtract(suggestedSleepHours, 'hour');
    
            // Bedtime can't be before 22:00
            const minBedtime = dayjs('22:00', 'YYYY-MM-DDTHH:mm:ss');
            if (suggestedBedtime.isBefore(minBedtime)) {
                suggestedBedtime = minBedtime;
            }
    
            const newSuggestedSleepingTime = {
                category: "sleeping_time",
                userid: userid,
                date: today,
                start_time: suggestedBedtime.format('YYYY-MM-DDTHH:mm:ss'),
                end_time: wakeUpTime.format('YYYY-MM-DDTHH:mm:ss'),
                check: null
            };
    
            await suggestedActivityDAO.addSuggestedActivity(newSuggestedSleepingTime);

            // Step 6: Suggest a power nap if the user has a low sleep score
            const startTime = dayjs('14:00', 'YYYY-MM-DDTHH:mm:ss');
            const endTime = dayjs('17:30', 'YYYY-MM-DDTHH:mm:ss');
 
            let maxConsecutiveMinutes = 0;
            let availableStartTime = null;
            let currentStartTime = startTime;
 
            while (currentStartTime.isBefore(endTime)) {
                const nextActivity = activities.find(activity => {
                    const activityStartTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');
                    return activityStartTime.isAfter(currentStartTime) || activityStartTime.isSame(currentStartTime);
                });
 
                const currentEndTime = nextActivity ? dayjs(nextActivity.start_time, 'YYYY-MM-DDTHH:mm:ss') : endTime;
                const availableMinutes = currentEndTime.diff(currentStartTime, 'minute');
 
                if (availableMinutes > maxConsecutiveMinutes) {
                    maxConsecutiveMinutes = availableMinutes;
                    availableStartTime = currentStartTime;
                }
 
                currentStartTime = nextActivity ? dayjs(nextActivity.end_time, 'YYYY-MM-DDTHH:mm:ss') : endTime;
            }
 
            if (maxConsecutiveMinutes >= 45 && sleepScore < 75) {
                const newSuggestedActivity1 = {
                    category: "power_nap",
                    userid: userid,
                    date: today,
                    start_time: availableStartTime.format('YYYY-MM-DDTHH:mm:ss'),
                    end_time: availableStartTime.add(45, 'minute').format('YYYY-MM-DDTHH:mm:ss'),
                    check: null
                };
                await suggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
            } else if (maxConsecutiveMinutes >= 20 && sleepScore < 75) {
                const newSuggestedActivity1 = {
                    category: "power_nap",
                    userid: userid,
                    date: today,
                    start_time: availableStartTime.format('YYYY-MM-DDTHH:mm:ss'),
                    end_time: availableStartTime.add(maxConsecutiveMinutes, 'minute').format('YYYY-MM-DDTHH:mm:ss'),
                    check: null
                };
                await suggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
            }
 
            // Step 7: Suggest a coffee break in the morning
            const morningStartTime = dayjs('09:00', 'YYYY-MM-DDTHH:mm:ss');
            const morningEndTime = dayjs('11:00', 'YYYY-MM-DDTHH:mm:ss');
            if (morningEndTime.diff(morningStartTime, 'minute') >= 10) {
                const newSuggestedActivity2 = {
                    category: "coffee",
                    userid: userid,
                    date: today,
                    start_time: morningStartTime.format('YYYY-MM-DDTHH:mm:ss'),
                    end_time: morningStartTime.add(10, 'minute').format('YYYY-MM-DDTHH:mm:ss'),
                    check: null
                };
                await suggestedActivityDAO.addSuggestedActivity(newSuggestedActivity2);
            }   
        } catch (err) {
            console.error("Error in createRoutine:", err);
            throw err;
        }
    }
    
    async editSuggestedActivity(suggestedActivity) {
        try {
            if (!suggestedActivity.id) {
                throw new Error('Suggested task ID not specified.');
            }
            if (!Number.isInteger(suggestedActivity.id)) {
                throw new Error('Suggested task ID must be an integer.');
            }

            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            // The activity is editable only if it has not already passed
            const currentTime = dayjs();
            const OldSuggestedActivity = await suggestedActivityDAO.getSuggestedActivityById(suggestedActivity.id, suggestedActivity.userid);
            const OldActivityTime = dayjs(OldSuggestedActivity.start_time, 'HH:mm'); 
            const NewActivityTime = dayjs(suggestedActivity.start_time, 'HH:mm');   
            const timeFormat = 'HH:mm';

            if (suggestedActivity.start_time == null || suggestedActivity.end_time == null) {
                throw new Error("Start time or end time cannot be null.");
            }
            if (!dayjs(suggestedActivity.start_time, timeFormat, true).isValid() || 
                !dayjs(suggestedActivity.end_time, timeFormat, true).isValid()) {
                throw new Error("Invalid time format. Expected format is 'HH:mm'.");
            }
            if (OldActivityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to change a suggested activity for an hour that has already passed.');
            }

            if (NewActivityTime.isBefore(currentTime)) {
                throw new Error('it is not possible to insert the activity in a past hour');
            }

            // Check if the new suggested activity overlaps with another activity
            const today = dayjs().format('YYYY/MM/DD');
            const activities = await ActivityDao.getActivityByDate(today, userid);
            const suggestedActivities = await suggestedActivityDAO.getSuggestedActivity(userid, suggestedActivity.date); 

            const timeActivities = activities.map(activity => {
                return {
                    start_time: dayjs(`${activity.date}T${activity.start_time}`),
                    end_time: dayjs(`${activity.date}T${activity.end_time}`)
                };
            });
            
            const timeSuggestedActivities = suggestedActivities.map(activity => ({
                start_time: dayjs(`${activity.date}T${activity.start_time}`),
                end_time: dayjs(`${activity.date}T${activity.end_time}`)
            }));


            const newStartTime = dayjs(`${today}T${suggestedActivity.start_time}`);
            const newEndTime = dayjs(`${today}T${suggestedActivity.end_time}`);

            const isOverlapping = (start1, end1, start2, end2) => {
                return start1.isBefore(end2) && start2.isBefore(end1);
            };

            for (const activity of [...timeActivities, ...timeSuggestedActivities]) {
                if (isOverlapping(newStartTime, newEndTime, activity.start_time, activity.end_time)) {
                    throw new Error('The new suggested activity time overlaps with an existing activity.');
                }
            }

            const existingPowerNap = suggestedActivities.find(activity => activity.category === 'power_nap');
            if (existingPowerNap && suggestedActivity.category === 'power_nap') {
                throw new Error('It is not possible to insert a new power nap activity as one already exists for the day.');
            }

            return await suggestedActivityDAO.editSuggestedActivity(suggestedActivity);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async deleteSuggestedActivity(id, user) {
        try {
            if (!id) {
                throw new Error('Suggested task ID not specified.');
            }
            if (!user) {
                throw new Error('User not specified.');
            }
            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            const currentTime = dayjs();
            const suggestedActivity = await suggestedActivityDAO.getSuggestedActivityById(id, user);
            const activityTime = dayjs(suggestedActivity.start_time, 'HH:mm');
            if (activityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to delete a suggested activity for an hour that has already passed.');
            }

            return await suggestedActivityDAO.deleteSuggestedActivity(id, user);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async checkSuggestedActivity(id, user, answer) {
        try {
            if (!id) {
                throw new Error('Suggested task ID not specified.');
            }
            if (!user) {
                throw new Error('User not specified.');
            }
            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            const validAnswers = ['Yes', 'No', 'Partially'];
            if (!validAnswers.includes(answer.answer)) {
                throw new Error('Invalid answer value.');
            }

            const timeFormat = 'HH:mm';
            if (answer.answer === 'Partially' && (!dayjs(answer.effective_start_time, timeFormat, true).isValid() || 
                !dayjs(answer.effective_end_time, timeFormat, true).isValid())) {
                throw new Error("Invalid time format. Expected format is 'HH:mm'.");
            }

            return await suggestedActivityDAO.checkSuggestedActivity(id, user, answer);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async getSuggestedActivityByDate(userid, date) {
        try {
            if (!userid) {
                throw new Error('User ID not specified.');
            }
            if (!date) {
                throw new Error('Date not specified.');
            }
            if (!dayjs(date, 'YYYY/MM/DD', true).isValid()) {
                throw new Error('Invalid date format. Expected format is YYYY/MM/DD.');
            }
            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            const activities = await suggestedActivityDAO.getSuggestedActivityByDate(userid, date);
            return activities;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }
}

export default SuggestedActivityController;
