import db from './db.mjs';
const dayjs = require('dayjs');

export default function FeedbackDAO(){
    this.getFeedback = () => {
        return new Promise((resolve, reject) => {
            const sql = "SELECT * FROM feedback";
            db.all(sql, [], (err,rows) => {
                if(err){
                    reject(err);
                    return;
                }
                if(rows.length === 0){
                    resolve({message: "No feedback found"})
                }else{
                    resolve(rows);
                }
            })
        })
    }
    
    this.getFeedbackByUserId = (id) => {
        return new Promise((resolve, reject) => {
            if (!id || typeof id !== 'number' || id <= 0) {
                reject(new Error("Invalid user ID provided"));
                return;
            }
            
            const sql = "SELECT * FROM feedback WHERE iduser = ?";
            db.all(sql, [id], (err, rows) => {
                if(err){
                    reject(err);
                    return;
                }
                if(rows.length === 0){
                    resolve({message: "No feedback found"})
                }
                else{
                    resolve(rows);
                }
            });
        })
    }

    this.getLastFeedbackByUserId = (id) => {
        return new Promise((resolve, reject) => {
            if (!id || typeof id !== 'number' || id <= 0) {
                reject(new Error("Invalid user ID provided"));
                return;
            }
    
            const sql = "SELECT * FROM feedback WHERE iduser = ? ORDER BY date DESC LIMIT 1";
            db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(err);
                    return;
                }
                if (!row) {
                    resolve({ message: "No feedback found for this user" });
                } else {
                    resolve(row);
                }
            });
        });
    };
    

    this.createFeedback = (iduser, q1, q2, q3, q4, q5) => {
        return new Promise((resolve, reject) => {
            if (!id || typeof id !== 'number' || id <= 0) {
                reject(new Error("Invalid user ID provided"));
                return;
            }

            const questions = [q1, q2, q3, q4, q5];
            questions.forEach((q) => {
                if (typeof q !== 'number' || q < 1 || q > 5) {
                    reject(new Error("Invalid feedback values. Must be numbers between 1 and 5."));
                    return;
                }
            });

            const sql = "INSERT INTO feedback (iduser, q1, q2, q3, q4, q5, date) VALUES (?, ?, ?, ?, ?, ?, ?)";
            const currentDate = dayjs().format('YYYY/MM/DD');
            db.run(sql, [iduser, q1, q2, q3, q4, q5, currentDate], function(err){
                if(err){
                    reject(err);
                    return;
                }
                resolve({id: this.lastID, iduser, q1, q2, q3, q4, q5, currentDate})
            })
        })
    }
}