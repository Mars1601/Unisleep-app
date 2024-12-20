import {suggested_activity} from "../components/suggested_activity.mjs";

class DaoSuggestedActivity {
    async getSuggestedActivity() {
        return new Promise((res, rej) => {
            const sql = "SELECT * FROM suggested_activity";
            db.get(sql, [], (err, rows) => {
                if (err) rej(err);
                if (!rows) {
                    //unico errore: non ci sono attività suggerite
                    res({error: "No suggested_activity found"});
                } else {
                    res(rows);
                }
            });
        });
    }

    async addSuggestedActivity(suggestedActivity) {
        return new Promise((res, rej) => {
            //se sono state aggiunte attività da utente
            const userAct = db.collection("activity").find({userid: suggestedActivity.userid}).toArray();
            if (userAct.length === 0) {
                rej({error: "Suggested activities cannot be generated: no activities found for the user."});
            } else {
                const sql = "INSERT INTO suggested_activity (category, userid, date, start_time, end_time, check) VALUES (?,?,?,?,?, ?)";  
                //check no? !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! per il momento ho messo di default no, poi viene aggiornato quando arriva notifica
                db.run(sql, [suggestedActivity.category, suggestedActivity.userid, suggestedActivity.date, suggestedActivity.start_time, suggestedActivity.end_time, "no"], (err) => {
                    if (err) rej(err);
                    res({message: "Suggested activity added"});
                });
            }
        });
    }

    async deleteSuggestedActivity(id) {
        
    }

   
}