import dayjs from 'dayjs';
import SuggestedActivity from '../components/suggested_activity.mjs';
import SuggestedActivityDAO from '../dao/dao-suggested_activity.mjs';
import ActivityDao from '../dao/dao-activity.mjs';


class SuggestedActivityController {

    async addSuggestedActivity(suggestedActivity) {
        try {
            if (!suggestedActivity) {
                throw new Error('Suggested activity not specified.');
            }
            else {
                const suggestedActivityDAO = new SuggestedActivityDAO();
                await suggestedActivityDAO.addSuggestedActivity(suggestedActivity);
            }
        }catch (err) {
            console.error(err);
            throw err;
        }
    }
    async createRoutine(userid) {
        try {
            const activityDao = new ActivityDao();
            const suggestedActivityDAO = new SuggestedActivityDAO();  
            const today = dayjs().format('YYYY-MM-DD');
            const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');

            const todaySuggestedActivities = await suggestedActivityDAO.getSuggestedActivityByDate(today, userid);
            
            if (todaySuggestedActivities.length > 0) {
                throw new Error("A suggested activity already exists for today. Creation of new activities is not allowed.");
            }
    
            // Step 1: Recover today's activities and yesterday's suggested activities
            const activities = await activityDao.getActivityByDate(today, userid);
            const yesterdaySuggestedActivities = await suggestedActivityDAO.getSuggestedActivityByDate(yesterday, userid);
            let sleepingHours;

            if (yesterdaySuggestedActivities.length === 0) {
                // Default case: no suggested activities for yesterday
                sleepingHours = 8;
            }
            else{
                // Step 2: Calculate sleeping hours
                sleepingHours = yesterdaySuggestedActivities
                .filter(activity => ['sleeping_time', 'power_nap', 'recovery_sleep'].includes(activity.category))
                .reduce((total, activity) => {
                    if (activity.check === 'No') return total;
                    let startTime, endTime;
                    if (activity.check === 'Yes' || activity.check === null) {
                        startTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');
                        endTime = dayjs(activity.end_time, 'YYYY-MM-DDTHH:mm:ss');
                    } else if (activity.check === 'Partially') {
                        startTime = dayjs(activity.effective_start_time, 'YYYY-MM-DDTHH:mm:ss');
                        endTime = dayjs(activity.effective_end_time, 'YYYY-MM-DDTHH:mm:ss');
                    }

                    return total + endTime.diff(startTime, 'hour', true);
                }, 0);
            }
    
            // Step 3: Analyze routine
            const analyzeRoutine = (activities) => {
                return activities.reduce((acc, activity) => {
                    const duration = dayjs(activity.end_time, 'YYYY-MM-DDTHH:mm:ss').diff(
                        dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss'),
                        'minute'
                    );
                    acc[activity.category] = (acc[activity.category] || 0) + duration;
                    return acc;
                }, {});
            };
    
            const routineToday = analyzeRoutine(activities);
    
            // Step 4: Calculate sleep score
            let sleepScore = 100;
            let sleepingHoursDifference = sleepingHours < 7 ? 7 - sleepingHours : 0;

            if (routineToday['sport'] >= 120) {
                sleepScore -= 25;
            }
            if (routineToday['study'] >= 180) {
                sleepScore -= 25; 
            }
            if (routineToday['lecture'] >= 300) {
                sleepScore -= 25;
            }
            if (routineToday['leisure'] >= 120) {
                sleepScore -= 10;
            }
            sleepScore = Math.max(0, sleepScore);
    
            // Step 5: Decide the suggested sleeping time
            let suggestedSleepHours = 7;
            
            if ((sleepScore <= 50) || (sleepingHoursDifference < 1 && sleepingHoursDifference > 0)) {
                suggestedSleepHours += 1; 
            }
            
            const tomorrow = dayjs(today).add(1, 'day').format('YYYY-MM-DD');
            const isDefaultCase = yesterdaySuggestedActivities.length === 0;
            const nextDayActivities = await activityDao.getActivityByDate(tomorrow, userid);

            const firstActivity = nextDayActivities.reduce((earliest, activity) => {
                const activityStartTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');
                return activityStartTime.isBefore(earliest) ? activityStartTime : earliest;
            }, dayjs(`${tomorrow}T23:59:59`, 'YYYY-MM-DDTHH:mm:ss'));

            let startTime1, endTime1;

            if (isDefaultCase) {
                sleepingHours = 8;
                suggestedSleepHours = 8;
                startTime1 = dayjs(`${tomorrow}T00:00:00`, 'YYYY-MM-DDTHH:mm:ss');
                endTime1 = dayjs(`${tomorrow}T08:00:00`, 'YYYY-MM-DDTHH:mm:ss');
            }
            else {
                if (nextDayActivities.length === 0) {
                    endTime1 = dayjs(`${tomorrow}T08:00:00`, 'YYYY-MM-DDTHH:mm:ss');
                }
                else if (firstActivity.isAfter(dayjs(`${tomorrow}T10:30:00`, 'YYYY-MM-DDTHH:mm:ss'))){
                    endTime1 = dayjs(`${tomorrow}T09:00:00`, 'YYYY-MM-DDTHH:mm:ss');
                }
                else {
                    endTime1 = firstActivity.subtract(90, 'minute');
                } 
            
                startTime1 = endTime1.subtract(suggestedSleepHours, 'hour');
            }   
            
            while (true) {
                const overlappingActivity = activities.find(activity => {
                    const activityStart = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');
                    const activityEnd = dayjs(activity.end_time, 'YYYY-MM-DDTHH:mm:ss');
                    return (
                        startTime1.isBefore(activityEnd) && endTime1.isAfter(activityStart)
                    );
                });
                if (overlappingActivity) {
                    const activityEnd = dayjs(overlappingActivity.end_time, 'YYYY-MM-DDTHH:mm:ss');
                    startTime1 = activityEnd.add(30, 'minute');
                } else {
                    break;
                }
            }
    
            const newSuggestedSleepingTime = {
                category: "sleeping_time",
                userid: userid,
                date: today,
                start_time: startTime1.format('YYYY-MM-DDTHH:mm:ss'),
                end_time: endTime1.format('YYYY-MM-DDTHH:mm:ss'),
                check: null
            };
    
            await suggestedActivityDAO.addSuggestedActivity(newSuggestedSleepingTime);
            

            // Step 6: Suggest a power nap (if the user has a low sleep score) or a recovery sleep (if the user sleeps less than 6 hours)

            if(sleepingHoursDifference >= 1){

                //recovery sleep
                const startTime2 = dayjs(`${today}T14:00:00`, 'YYYY-MM-DDTHH:mm:ss');
                const endTime2 = dayjs(`${today}T19:00:00`, 'YYYY-MM-DDTHH:mm:ss');

                let maxConsecutiveMinutes = 0;
                let availableStartTime = null;
                let currentStartTime = startTime2;

                while (currentStartTime.isBefore(endTime2)) {
                    const nextActivity = activities.find(activity => {
                        const activityStartTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');   
                        return activityStartTime.isAfter(currentStartTime) || activityStartTime.isSame(currentStartTime);
                    });
    
                    const currentEndTime = nextActivity ? dayjs(nextActivity.start_time, 'YYYY-MM-DDTHH:mm:ss') : endTime2;
                    const availableMinutes = currentEndTime.diff(currentStartTime, 'minute');
    
                    if (availableMinutes > maxConsecutiveMinutes) {
                        maxConsecutiveMinutes = availableMinutes;
                        availableStartTime = currentStartTime;
                    }
    
                    currentStartTime = nextActivity ? dayjs(nextActivity.end_time, 'YYYY-MM-DDTHH:mm:ss') : endTime2;
                }
                
                // The recovery_sleep duration is chosen between the minimum between the maximum free interval and the difference between 6 hours and the sleeping hours 
                const duration = Math.min(maxConsecutiveMinutes, Math.round(sleepingHoursDifference * 60));

                const newSuggestedActivity1 = {
                    category: "recovery_sleep",
                    userid: userid,
                    date: today,
                    start_time: availableStartTime.format('YYYY-MM-DDTHH:mm:ss'),
                    end_time: availableStartTime.add(duration, 'minute').format('YYYY-MM-DDTHH:mm:ss'),
                    check: null
                };
                await suggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
                
            }
            else{
                
                //Power Nap

                const startTime2 = dayjs(`${today}T14:00:00`, 'YYYY-MM-DDTHH:mm:ss');
                const endTime2 = dayjs(`${today}T17:30:00`, 'YYYY-MM-DDTHH:mm:ss');
    
                let maxConsecutiveMinutes = 0;
                let availableStartTime = null;
                let currentStartTime = startTime2;
    
                while (currentStartTime.isBefore(endTime2)) {
                    const nextActivity = activities.find(activity => {
                        const activityStartTime = dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss');   
                        return activityStartTime.isAfter(currentStartTime) || activityStartTime.isSame(currentStartTime);
                    });
    
                    const currentEndTime = nextActivity ? dayjs(nextActivity.start_time, 'YYYY-MM-DDTHH:mm:ss') : endTime2;
                    const availableMinutes = currentEndTime.diff(currentStartTime, 'minute');
    
                    if (availableMinutes > maxConsecutiveMinutes) {
                        maxConsecutiveMinutes = availableMinutes;
                        availableStartTime = currentStartTime;
                    }
    
                    currentStartTime = nextActivity ? dayjs(nextActivity.end_time, 'YYYY-MM-DDTHH:mm:ss') : endTime2;
                }
    
                if (maxConsecutiveMinutes >= 45 && sleepScore <= 75) {
                    const newSuggestedActivity1 = {
                        category: "power_nap",
                        userid: userid,
                        date: today,
                        start_time: availableStartTime.format('YYYY-MM-DDTHH:mm:ss'),
                        end_time: availableStartTime.add(45, 'minute').format('YYYY-MM-DDTHH:mm:ss'),
                        check: null
                    };
                    await suggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
                } else if (maxConsecutiveMinutes >= 20 && sleepScore <= 75) {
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
            }
 
            // Step 7: Suggest a coffee break in the morning if the user does not wake up late
            const yesterdaySleepingActivity = yesterdaySuggestedActivities.find(activity => activity.category === 'sleeping_time');

            let coffeeStartTime;

            if (yesterdaySleepingActivity) {
                const wakeUpTime = dayjs(yesterdaySleepingActivity.end_time, 'YYYY-MM-DDTHH:mm:ss');
                coffeeStartTime = wakeUpTime.add(3, 'hour');
            } else {
                
                coffeeStartTime = dayjs(`${today}T10:00:00`, 'YYYY-MM-DDTHH:mm:ss');
            }
            const coffeeEndTime = coffeeStartTime.add(10, 'minute');

            const newSuggestedActivity2 = {
                category: "coffee",
                userid: userid,
                date: today,
                start_time: coffeeStartTime.format('YYYY-MM-DDTHH:mm:ss'),
                end_time: coffeeEndTime.format('YYYY-MM-DDTHH:mm:ss'),
                check: null
            };
            await suggestedActivityDAO.addSuggestedActivity(newSuggestedActivity2);
                 
        } catch (err) {
            console.error(err);
            throw err;
        }
    }
    
    async editSuggestedActivity(suggestedActivity) {
        try {

            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            const activityDao = new ActivityDao();
            // The activity is editable only if it has not already passed
            const currentTime = dayjs();
            let OldSuggestedActivity;
            try {
                OldSuggestedActivity = await suggestedActivityDAO.getSuggestedActivityById(suggestedActivity.id, suggestedActivity.userid);
            } catch (err) {
                throw new Error('Suggested Activity not found or not associated to the user');
            }
            const OldActivityTime = dayjs(OldSuggestedActivity.start_time, 'YYYY-MM-DDTHH:mm:ss'); 
            const NewActivityTime = dayjs(suggestedActivity.start_time, 'YYYY-MM-DDTHH:mm:ss');   
            const NewActivityEndTime = dayjs(suggestedActivity.end_time, 'YYYY-MM-DDTHH:mm:ss');
            
            if (NewActivityTime.isAfter(NewActivityEndTime)) {
                throw new Error('Start time cannot be after end time.');
            }            

            if (OldActivityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to change a suggested activity for an hour that has already passed.');
            }

            if (NewActivityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to insert the activity in a past hour');
            }

            // Check if the new suggested activity overlaps with another activity
            const today = dayjs().format('YYYY-MM-DD');
            const activities = await activityDao.getActivityByDate(today, suggestedActivity.userid);
            const suggestedActivities = await suggestedActivityDAO.getSuggestedActivityByDate(today, suggestedActivity.userid); 

            const timeActivities = activities.map(activity => {
                return {
                    start_time: dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss'),
                    end_time: dayjs(activity.end_time, 'YYYY-MM-DDTHH:mm:ss')
                };
            });
            const timeSuggestedActivities = suggestedActivities.filter(activity => activity.id !== suggestedActivity.id).map(activity => {
                return{
                    start_time: dayjs(activity.start_time, 'YYYY-MM-DDTHH:mm:ss'),
                    end_time: dayjs(activity.end_time, 'YYYY-MM-DDTHH:mm:ss')
                }
            });

            const newStartTime = dayjs(suggestedActivity.start_time, 'YYYY-MM-DDTHH:mm:ss');
            const newEndTime = dayjs(suggestedActivity.end_time, 'YYYY-MM-DDTHH:mm:ss');

            const isOverlapping = (start1, end1, start2, end2) => {
                return start1.isBefore(end2) && start2.isBefore(end1);
            };

            
            for (const activity of [...timeActivities, ...timeSuggestedActivities]) {
                //If the suggested activity is coffee it can overlap with other activities, but not with other suggested activities
                if (OldSuggestedActivity.category === "coffee" && !timeSuggestedActivities.includes(activity)) {
                    continue; 
                }
                if (isOverlapping(newStartTime, newEndTime, activity.start_time, activity.end_time)) {
                    throw new Error('The new suggested activity time overlaps with an existing activity.');
                }
                
            }
            

            return await suggestedActivityDAO.editSuggestedActivity(suggestedActivity);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async deleteSuggestedActivity(id) {
        try {
            if (!id) {
                throw new Error('Suggested task ID not specified.');
            }
    
            const suggestedActivityDAO = new SuggestedActivityDAO();
            const currentTime = dayjs();
    
            const suggestedActivity = await suggestedActivityDAO.getSuggestedActivityById(id);
    
            if (suggestedActivity.category === 'sleeping_time') {
                throw new Error('It is not possible to delete an activity with category sleeping_time.');
            }

            const activityTime = dayjs(suggestedActivity.end_time, 'HH:mm');
            if (activityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to delete a suggested activity for an hour that has already passed.');
            }
    
            const result = await suggestedActivityDAO.deleteSuggestedActivity(id);
    
            return result;  
        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    async deleteTodaySuggestedActivities(date) {
        try {
            if (!date) {
                throw new Error('Date not specified.');
            }
    
            const suggestedActivityDAO = new SuggestedActivityDAO();
            const result = await suggestedActivityDAO.deleteTodaySuggestedActivities(date);
    
            return result;  
        } catch (err) {
            console.error(err);
            throw err;
        }
    }
    

    async checkSuggestedActivity(id, userid, answer) {
        try {
            if (!id) {
                throw new Error('Suggested task ID not specified.');
            }
            if (!userid) {
                throw new Error('User not specified.');
            }
            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            const validAnswers = ['Yes', 'No', 'Partially'];
            if (!validAnswers.includes(answer.answer)) {
                throw new Error('Invalid answer value.');
            }

            const timeFormat = 'YYYY-MM-DDTHH:mm:ss';
            if (answer.answer === 'Partially') {
                if (dayjs(answer.effective_start_time).isAfter(dayjs(answer.effective_end_time))) {
                    throw new Error('Start time cannot be after end time.');
                }
                if (!dayjs(answer.effective_start_time, timeFormat, true).isValid() || 
                    !dayjs(answer.effective_end_time, timeFormat, true).isValid()) {
                    throw new Error("Invalid time format. Expected format is 'YYYY-MM-DDTHH:mm:ss'.");
                }
            }
            const currentTime = dayjs();
            const suggestedActivity = await suggestedActivityDAO.getSuggestedActivityById(id);
            const activityEndTime = dayjs(suggestedActivity.end_time, timeFormat);
            if (currentTime.isBefore(activityEndTime)) {
                throw new Error('Cannot check the activity because it is not yet finished.');
            }

            return await suggestedActivityDAO.checkSuggestedActivity(id, userid, answer);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async getSuggestedActivityByDate(date, userid) {
        try {
            
            const suggestedActivityDAO = new SuggestedActivityDAO(); 
            const activities = await suggestedActivityDAO.getSuggestedActivityByDate(date, userid);
            return activities;
        } catch (err) {
            console.error(err);
            throw err;
        }
    }
}

export default SuggestedActivityController;
