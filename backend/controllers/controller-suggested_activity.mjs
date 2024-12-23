import dayjs from 'dayjs';
import SuggestedActivity from '../models/model-suggested_activity.mjs';
import SuggestedActivityDAO from '../dao/dao-suggested_activity.mjs';
import ActivityDao from '../dao/dao-activity.mjs';

class SuggestedActivityController {
    async addSuggestedActivity(userid) {
        try {
            const today = dayjs().format('YYYY-MM-DD');
            const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');

            // Step 1: Recupera le attività di oggi e di ieri
            const activities = await ActivityDao.getActivityByDate(today, userid);
            const yesterdaySuggestedActivities = await SuggestedActivityDAO.getSuggestedActivity(userid, yesterday);

            // Step 2: Calcola le ore di sonno della notte precedente
            const sleepingHours = yesterdaySuggestedActivities
                .filter(activity => activity.category === 'sleeping_time')
                .reduce((total, activity) => {
                    // TO DO: Aggiungere un check riguardo la durata del sonno effettiva verificabile con il campo check inserito dall'utente
                    const startTime = dayjs(activity.start_time, 'HH:mm');
                    const endTime = dayjs(activity.end_time, 'HH:mm');
                    return total + endTime.diff(startTime, 'hour', true); // Ore totali
                }, 0);

            // Step 3: Calcola le ore svolte in ogni attività oggi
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

            // Step 4: Calcola lo sleepScore
            let sleepScore = 100;
            if (sleepingHours < 6) {
                sleepScore -= (6 - sleepingHours) * 10; // Penalità per ore di sonno insufficienti
            }
            if (routineToday['sport'] > 120) {
                sleepScore -= 10; // Penalità per attività fisica intensa
            }
            if (routineToday['study'] > 180) {
                sleepScore -= 10; // Penalità per studio prolungato
            }if (routineToday['lecture'] > 300) {
                sleepScore -= 10; // Penalità per ore di lezione seguite prolungata
            }if (routineToday['leisure'] > 120) {
                sleepScore -= 5; // Penalità per ore di attività piacevoli prolungate
            }
            sleepScore = Math.max(0, sleepScore); // Assicura che il punteggio non scenda sotto 0

            // Step 5: Determina le ore di sonno consigliate
            const defaultSleepHours = 7.5;
            let suggestedSleepHours = defaultSleepHours;
            if (sleepScore < 50) {
                suggestedSleepHours += 1; // Aggiungi un'ora in caso di punteggio basso
            } else if (sleepScore > 75) {
                suggestedSleepHours -= 0.5; // Riduci leggermente per punteggi alti
            }

            const nextDayActivities = await ActivityDao.getActivityByDate(dayjs(today).add(1, 'day').format('YYYY-MM-DD'), userid);
            let wakeUpTime = dayjs('08:00', 'HH:mm'); // Default sveglia alle 08:00

            if (nextDayActivities.length > 0) {
                const firstActivity = nextDayActivities.reduce((earliest, activity) => {
                    const activityStartTime = dayjs(activity.start_time, 'HH:mm');
                    return activityStartTime.isBefore(earliest) ? activityStartTime : earliest;
                }, dayjs('23:59', 'HH:mm'));
                if (firstActivity.isBefore(dayjs('10:00', 'HH:mm'))) {
                    wakeUpTime = firstActivity.subtract(60, 'minute'); // Sveglia 60 minuti prima della prima attività
                }
            }

            // Calcolo di suggestedBedtime
            let suggestedBedtime = wakeUpTime.subtract(suggestedSleepHours, 'hour');

            // Assicura che il bedtime sia tra le 22:00 e le 08:00
            const minBedtime = dayjs('22:00', 'HH:mm');
            const maxBedtime = dayjs('08:00', 'HH:mm').subtract(suggestedSleepHours, 'hour');

            if (suggestedBedtime.isBefore(minBedtime)) {
                suggestedBedtime = minBedtime;
            } else if (suggestedBedtime.isAfter(maxBedtime)) {
                suggestedBedtime = maxBedtime;
            }

            const newSuggestedSleepingTime = {
                category: "sleeping_time",
                userid: userid,
                date: today,
                start_time: suggestedBedtime.format('HH:mm'),
                end_time: suggestedBedtime.add(suggestedSleepHours, 'hour').format('HH:mm'),
                check: null
            };
            await SuggestedActivityDAO.addSuggestedActivity(newSuggestedSleepingTime);

            // Step 7: Calcola e suggerisci il power nap o il caffè
            const startTime = dayjs('14:00', 'HH:mm');
            const endTime = dayjs('17:30', 'HH:mm');

            let maxConsecutiveMinutes = 0;
            let availableStartTime = null;
            let currentStartTime = startTime;

            while (currentStartTime.isBefore(endTime)) {
                const nextActivity = activities.find(activity => {
                    const activityStartTime = dayjs(activity.start_time, 'HH:mm');
                    return activityStartTime.isAfter(currentStartTime) || activityStartTime.isSame(currentStartTime);
                });

                const currentEndTime = nextActivity ? dayjs(nextActivity.start_time, 'HH:mm') : endTime;
                const availableMinutes = currentEndTime.diff(currentStartTime, 'minute');

                if (availableMinutes > maxConsecutiveMinutes) {
                    maxConsecutiveMinutes = availableMinutes;
                    availableStartTime = currentStartTime;
                }

                currentStartTime = nextActivity ? dayjs(nextActivity.end_time, 'HH:mm') : endTime;
            }

            if (maxConsecutiveMinutes >= 45) {
                const newSuggestedActivity1 = {
                    category: "power_nap",
                    userid: userid,
                    date: today,
                    start_time: availableStartTime.format('HH:mm'),
                    end_time: availableStartTime.add(45, 'minute').format('HH:mm'),
                    check: null
                };
                await SuggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
            } else if (maxConsecutiveMinutes >= 20) {
                const newSuggestedActivity1 = {
                    category: "power_nap",
                    userid: userid,
                    date: today,
                    start_time: availableStartTime.format('HH:mm'),
                    end_time: availableStartTime.add(maxConsecutiveMinutes, 'minute').format('HH:mm'),
                    check: null
                };
                await SuggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
            }

            // Suggerisci il caffè se ci sono slot brevi al mattino
            const morningStartTime = dayjs('09:00', 'HH:mm');
            const morningEndTime = dayjs('11:00', 'HH:mm');
            if (morningEndTime.diff(morningStartTime, 'minute') >= 10) {
                const newSuggestedActivity2 = {
                    category: "coffee",
                    userid: userid,
                    date: today,
                    start_time: morningStartTime.format('HH:mm'),
                    end_time: morningStartTime.add(10, 'minute').format('HH:mm'),
                    check: null
                };
                await SuggestedActivityDAO.addSuggestedActivity(newSuggestedActivity2);
            }
        } catch (err) {
            console.error(err);
            return err;
        }
    }
}

export default SuggestedActivityController;
