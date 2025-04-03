import db from '../db.mjs';
import dayjs from 'dayjs';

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
                resolve(row || null);
            });
        });
    };
    
    

    this.createFeedback = (iduser, q1, q2, q3, q4, q5, q6, q7) => {
        return new Promise((resolve, reject) => {
            if (!iduser || typeof iduser !== 'number' || iduser <= 0) {
                reject(new Error("Invalid user ID provided"));
                return;
            }

            const questions = [q1, q2, q3, q4, q5, q6, q7];
            for (let q of questions) {
                if (typeof q !== 'number' || q < 1 || q > 5) {
                    return reject(new Error("Invalid feedback values. Must be numbers between 1 and 5."));
                }
            }
            
            
            const sql = "INSERT INTO feedback (iduser, q1, q2, q3, q4, q5, q6, q7, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            const currentDate = dayjs().format('YYYY-MM-DD');
            
            console.log("Tentativo di inserimento feedback:", {
                iduser, q1, q2, q3, q4, q5, q6, q7, currentDate
            })
            
            db.run(sql, [iduser, q1, q2, q3, q4, q5, q6, q7, currentDate], function(err){
                if(err){
                    reject(err);
                    return;
                }
                resolve({id: this.lastID, iduser, q1, q2, q3, q4, q5, q6, q7, currentDate})
            })
        })
    }
}