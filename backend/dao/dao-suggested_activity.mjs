import {suggested_activity} from "../components/suggested_activity.mjs";

class DaoSuggestedActivity {
    async getSuggestedActivity() {
        return new Promise((res, rej) => {
            const sql = "SELECT * FROM suggested_activities";
            db.get(sql, [], (err, rows) => {
                if (err) rej(err);
                if (!rows) {
                    //unico errore: non ci sono attività suggerite
                    res({error: "No suggested_activity found"});
                } else {
                    const suggested_activities = rows.map(row => new suggested_activity(
                        row.id,
                        row.category,
                        row.userid,
                        row.date,
                        row.start_time,
                        row.end_time,
                        row.check
                    ));
                    res(suggested_activities);
                }
            });
        });
    }

    async addSuggestedActivity(suggestedActivity) {
        return new Promise((res, rej) => {
            //se sono state aggiunte attività da utente
            const userAct = db.collection("activities").find({userid: suggestedActivity.userid}).toArray();
            if (userAct.length === 0) {
                rej({error: "Suggested activities cannot be generated: no activities found for the user."});
            } else {
                const sql = "INSERT INTO suggested_activities (category, userid, date, start_time, end_time, check) VALUES (?,?,?,?,?, ?)";  
                //check no? !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! per il momento ho messo di default no, poi viene aggiornato quando arriva notifica
                db.run(sql, [suggestedActivity.category, suggestedActivity.userid, suggestedActivity.date, suggestedActivity.start_time, suggestedActivity.end_time, "no"], (err) => {
                    if (err) rej(err);
                    res({message: "Suggested activity added"});
                });
            }
        });
    }

    async deleteSuggestedActivity(id) {
        return new Promise((res, rej) => {
            if (!rows) {
                //errore: non ci sono attività suggerite
                res({error: "No suggested_activity found"});
            }
            else {
                const sql = "DELETE FROM suggested_activities WHERE id = ?";
                db.run(sql, [id], (err) => {
                    if (err) rej(err);
                    res({message: "Suggested activity deleted"});
                });
            }
        });  
    }

    async updateSuggestedActivity(id, suggestedActivity){
        return new Promise((res, rej) => {
            if (!rows) {
                //errore: non ci sono attività suggerite
                res({error: "No suggested_activity found"});
            } else {
                const sql = "UPDATE suggested_activities SET category = ?, userid = ?, date = ?, start_time = ?, end_time = ?, check = ? WHERE id = ?";
                db.run(sql, [suggestedActivity.category, suggestedActivity.userid, suggestedActivity.date, suggestedActivity.start_time, suggestedActivity.end_time, suggestedActivity.check, id], (err) => {
                    if (err) rej(err);
                    res({message: "Suggested activity updated"});
                });
            }
        });
    }

    async checkSuggestedActivity(id) {
        return new Promise((res, rej) => {
            if (!rows) {
                //errore: non ci sono attività suggerite
                res({error: "No suggested_activity found"});
            } else {
                const sql = "UPDATE suggested_activities SET check = ? WHERE id = ?";
                db.run(sql, ["yes", id], (err) => {
                    if (err) rej(err);
                    res({message: "Suggested activity checked"});
                });
            }
        });
    }
    

   
}