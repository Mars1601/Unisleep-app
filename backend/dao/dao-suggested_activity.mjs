import {suggested_activity} from "../components/suggested_activity.mjs";

export default function SuggestedActivityDAO() {
    
    this.addSuggestedActivity = (suggestedActivity) => {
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

    this.editSuggestedActivity = (suggestedActivity) => {
        return new Promise(async (resolve, reject) => {
            const query = 'UPDATE suggested_activities SET category = ?, date = ?, start_time = ?, end_time = ?, check = ? WHERE id = ? AND userid = ?';
            db.run(query, [suggestedActivity.category, suggestedActivity.date, suggestedActivity.start_time, suggestedActivity.end_time, suggestedActivity.check, suggestedActivity.id, suggestedActivity.userid], function (err) {
                if (err) {
                    reject(err);
                }
                if (this.changes !== 1) {
                   reject(new Error("Suggestions not found or not associated to the user"));
                } else {
                    resolve(suggestedActivity, {message: "Suggested activity updated"});
                }
            });
        });
    };

    this.deleteSuggestedActivity = (user, id) => {
        return new Promise(async (resolve, reject) => {
            const query = 'DELETE FROM suggested_activities WHERE id = ? AND userid = ?';
            db.run(query, [id, user.id], function (err) {
                if (err) {
                    reject(err);
                } if (this.changes !== 1) {
                    reject(new Error("Suggested activity not found or not associated to the user"));
                } else {
                    resolve(this.changes, {message: "Suggested activity deleted"});
                }
            });
        });
    };

    this.checkSuggestedActivity = (id) => {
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


    this.getSuggestedActivity = (user) =>{

        return new Promise(async (resolve, reject) =>{
            try{
                const sql = 'SELECT * FROM suggested_activities WHERE userid = ?';
                db.all(sql, [user.id], (err, rows) => {
                    if (err){
                        reject(err);
                        return
                    } 
                    if(rows) {
                       rows.map(row => new SuggestedActivity(row.id, row.category, row.userid, row.date, row.start_time, row.end_time, row.check));
                       resolve(rows);
                    }else {
                        resolve([]);
                    }
                })
            }
            catch(error){
                reject(error);
            }

        })
    }
}
