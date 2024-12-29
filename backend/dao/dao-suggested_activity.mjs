import {SuggestedActivity} from "../components/suggested_activity.mjs";

export default function SuggestedActivityDAO() {

    this.addSuggestedActivity = (suggestedActivity) => {
        return new Promise(async (resolve, reject) => {
            
            try {
                const sql = "INSERT INTO suggested_activities (category, userid, date, start_time, end_time) VALUES(?, ?, ?, ?, ?)";
                db.run(sql, [suggestedActivity.category, suggestedActivity.userid, suggestedActivity.date, suggestedActivity.start_time, suggestedActivity.end_time], function (err) {
                    if (err) {
                        reject(err);
                        return
                    }
                    suggestedActivity.id = this.lastID;
                    resolve(suggestedActivity, {message: "Suggested activity added"});
                })
            } catch (error) {
                reject(error);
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
                   reject(new Error("Suggested Activity not found or not associated to the user"));
                } else {
                    resolve(suggestedActivity, {message: "Suggested activity updated"});
                }
            });
        });
    };

    this.deleteSuggestedActivity = (id, user) => {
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
    
    this.checkSuggestedActivity = (id, user, answer) => {
        return new Promise(async (resolve, reject) => {
            const validAnswers = ['Yes', 'No', 'Partially'];
            if (!validAnswers.includes(answer)) {
                return reject(new Error("Invalid answer value"));
            }
            const query = 'UPDATE suggested_activities SET check = ? WHERE id = ? AND userid = ?';
            db.run(query, [answer, id, user.id], function (err) {
                if (err) {
                    reject(err);
                }
                if (this.changes !== 1) {
                   reject(new Error("Suggested Activity not found or not associated to the user"));
                } else {
                    resolve({message: "Suggested activity checked"});
                }
            });
        });
    };

    this.getSuggestedActivity = (userid, date) =>{

        return new Promise(async (resolve, reject) =>{
            try{
                const sql = 'SELECT * FROM suggested_activities WHERE userid = ? AND date = ?';
                db.all(sql, [userid, date], (err, rows) => {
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

    this.getSuggestedActivityById = (id, userid) => {
        return new Promise(async (resolve, reject) => {
            const query = 'SELECT * FROM suggested_activities WHERE id = ? AND userid = ?';
            db.get(query, [id, userid], (err, row) => {
                if (err) {
                    reject(err);
                }
                if (row) {
                    resolve(new SuggestedActivity(row.id, row.category, row.userid, row.date, row.start_time, row.end_time, row.check));
                } else {
                    reject(new Error("Suggested activity not found or not associated to the user"));
                }
            });
        });
    }
}
