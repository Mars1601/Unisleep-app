import dayjs from 'dayjs';
import SuggestedActivity from '../components/suggested_activity.mjs';
import SuggestedActivityDAO from '../dao/dao-suggested_activity.mjs';
import ActivityDao from '../dao/dao-activity.mjs';

class SuggestedActivityController {
    async createRoutine() {
    
        try {  

            const today = dayjs().format('YYYY-MM-DD');
            const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');

            // Step 1: Recupera le attività di oggi e di ieri
            const activities = await ActivityDao.getActivityByDate(today, userid);
            const yesterdaySuggestedActivities = await SuggestedActivityDAO.getSuggestedActivity(userid, yesterday);

            // Step 2: Calcola le ore di sonno della notte precedente
            const sleepingHours = yesterdaySuggestedActivities
            .filter(activity => activity.category === 'sleeping_time' || 'power_nap')
            .reduce((total, activity) => {
                if (activity.check === 'no') {
                    return total; // Non considerare l'attività
                }

                let startTime, endTime;
                if (activity.check === 'yes') {
                    startTime = dayjs(activity.start_time, 'HH:mm');
                    endTime = dayjs(activity.end_time, 'HH:mm');
                } else if (activity.check === 'partially') {
                    startTime = dayjs(activity.effective_start_time, 'HH:mm');
                    endTime = dayjs(activity.effective_end_time, 'HH:mm');
                }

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

            if (maxConsecutiveMinutes >= 45 && sleepScore < 75) {
                const newSuggestedActivity1 = {
                    category: "power_nap",
                    userid: userid,
                    date: today,
                    start_time: availableStartTime.format('HH:mm'),
                    end_time: availableStartTime.add(45, 'minute').format('HH:mm'),
                    check: null
                };
                await SuggestedActivityDAO.addSuggestedActivity(newSuggestedActivity1);
            } else if (maxConsecutiveMinutes >= 20 && sleepScore < 75) {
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

    async editSuggestedActivity(NewSuggestedActivity) {
        try {
            // Controllo che l'ID sia specificato
            if (!NewSuggestedActivity.id) {
                throw new Error('Suggested task ID not specified.');
            }

            //si può modificare solo se l'ora non è passata
            const currentTime = dayjs();
            const OldSuggestedActivitiy = await SuggestedActivityDAO.getSuggestedActivityById(suggestedActivity.id, suggestedActivity.userid);
            const OldActivityTime = dayjs(OldSuggestedActivitiy.start_time, 'HH:mm'); 
            const NewActivityTime = dayjs(NewSuggestedActivity.start_time, 'HH:mm');   

            // attività passata
            if (OldActivityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to change a suggested activity for an hour that has already passed.');
            }

            // non è possibile inserire attività in un'ora che è già passata
            if (NewActivityTime.isBefore(currentTime)) {
                throw new Error('it is not possible to insert the activity in a past hour');
            }

            // controlla che non si voglia inserire attivtià in uno slot già occupato
            const today = dayjs().format('YYYY-MM-DD');
            const activities = await ActivityDao.getActivityByDate(today, userid);
            const suggestedActivities = await SuggestedActivityDAO.getSuggestedActivity(userid, suggestedActivity.date); 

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


            const newStartTime = dayjs(`${today}T${NewSuggestedActivity.start_time}`);
            const newEndTime = dayjs(`${today}T${NewSuggestedActivity.end_time}`);

            //funzione che viene richiamata per controllare se l'attività si sovrappone con un'altra attività
            const isOverlapping = (start1, end1, start2, end2) => {
                return start1.isBefore(end2) && start2.isBefore(end1);
            };

            for (const activity of [...timeActivities, ...timeSuggestedActivities]) {
                if (isOverlapping(newStartTime, newEndTime, activity.start_time, activity.end_time)) {
                    throw new Error('The new suggested activity time overlaps with an existing activity.');
                }
            }

            // Controlla se esiste già un'altra attività di categoria "power nap" nel giorno specificato - 
            // se sì, non è possibile inserirne un'altra
            const existingPowerNap = suggestedActivities.find(activity => activity.category === 'power_nap');
            if (existingPowerNap && NewSuggestedActivity.category === 'power_nap') {
                throw new Error('It is not possible to insert a new power nap activity as one already exists for the day.');
            }

            return await SuggestedActivityDAO.editSuggestedActivity(suggestedActivity);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async deleteSuggestedActivity(id, user) {
        try {
            // Controllo che l'ID sia specificato
            if (!id) {
                throw new Error('Suggested task ID not specified.');
            }

            // Controllo che l'utente sia specificato
            if (!user) {
                throw new Error('User not specified.');
            }

            //Controllo che l'attività non sia già passata
            const currentTime = dayjs();
            const suggestedActivity = await SuggestedActivityDAO.getSuggestedActivityById(id, user);
            const activityTime = dayjs(suggestedActivity.start_time, 'HH:mm');
            if (activityTime.isBefore(currentTime)) {
                throw new Error('It is not possible to delete a suggested activity for an hour that has already passed.');
            }

            return await SuggestedActivityDAO.deleteSuggestedActivity(id, user);
        } catch (err) {
            console.error(err);
            return err;
        }
    }

    async checkSuggestedActivity(id, user, answer) {
        try {
            // Controllo che l'ID sia specificato
            if (!id) {
                throw new Error('Suggested task ID not specified.');
            }

            // Controllo che l'utente sia specificato
            if (!user) {
                throw new Error('User not specified.');
            }

            // Controllo che la risposta sia valida
            const validAnswers = ['Yes', 'No', 'Partially'];
            if (!validAnswers.includes(answer)) {
                throw new Error('Invalid answer value.');
            }

            return await SuggestedActivityDAO.checkSuggestedActivity(id, user, answer);
        } catch (err) {
            console.error(err);
            return err;
        }
    }
}

export default SuggestedActivityController;
