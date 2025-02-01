import db from '../db.mjs';
import Activity from '../components/activity.mjs';


export default function ActivityDao(){

    this.addActivity= (activity)=>{
        return new Promise((resolve,reject)=>{
            const sql="INSERT INTO activities(description, category, iduser ,date, start_time, end_time,repetition) VALUES(?,?,?,?,?,?,?)";
            db.run(sql,[activity.description,activity.category,activity.idUser,activity.date,activity.start_time,activity.end_time,activity.repetition],function(err){
                if(err){
                    reject(err);
                }
                const lastID=this.lastID;
                resolve(lastID);
            });


        })
    
    };

    this.editActivity=(activity)=>{
        return new Promise((resolve,reject)=>{
            const sql="UPDATE activities SET description=?, category=?, iduser=?, date=?, start_time=?, end_time=?, repetition=? WHERE id=?";
            db.run(sql,[activity.description,activity.category,activity.idUser,activity.date,activity.start_time,activity.end_time,activity.repetition,activity.id],function(err){
                if(err){
                    reject(err);
                }
                resolve({ changes: this.changes });
            });
        });
    };

    this.deleteActivity=(id)=>{
        return new Promise((resolve,reject)=>{
            const sql="DELETE FROM activities WHERE id=?";
            db.run(sql,[id],function(err){
                if(err){
                    reject(err);
                }
                resolve({ changes: this.changes });
            });
        });
    };

    this.getActivityByDate = (date, iduser) => {
        return new Promise((resolve, reject) => {
            const sql = "SELECT * FROM activities WHERE date=? AND iduser=?";
            db.all(sql, [date, iduser], (err, rows) => {
                if (err) {
                    reject(err);
                }

                const activities = rows.map(row => new Activity(
                    row.id,
                    row.category,
                    row.date,
                    row.iduser,
                    row.start_time,
                    row.end_time,
                    row.repetition,
                    row.description
                ));
                resolve(activities);
            });
        });
    };

    this.getActivityById = (id) => {
        return new Promise((resolve, reject) => {
            const sql = "SELECT * FROM activities WHERE id=?";
            db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(err);
                }
                if (row) {
                    const activity = new Activity(
                        row.id,
                        row.category,
                        row.date,
                        row.iduser,
                        row.start_time,
                        row.end_time,
                        row.repetition,
                        row.description
                    );
                    resolve(activity);
                } else {
                    resolve(null);
                }
            });
        });
    };

    this.getActivitiesByDateRange = (startDate, endDate, idUser) => {
        return new Promise((resolve, reject) => {
            const sql = "SELECT * FROM activities WHERE date BETWEEN ? AND ? AND iduser=?";
            db.all(sql, [startDate, endDate, idUser], (err, rows) => {
                if (err) {
                    reject(err);
                }

                const activities = rows.map(row => new Activity(
                    row.id,
                    row.category,
                    row.date,
                    row.iduser,
                    row.start_time,
                    row.end_time,
                    row.repetition,
                    row.description
                ));
                resolve(activities);
            });
        });
    };

    this.getRelatedActivities = (userId, pattern, fromDate, toDate) => {
        return new Promise((resolve, reject) => {
            let sql = `
                SELECT * FROM activities 
                WHERE iduser = ? 
                AND date >= ? 
                AND date <= ?`;

            const params = [userId, fromDate, toDate];

            if (pattern.days.length > 0) {
                sql += ` AND repetition LIKE ?`;
                params.push(`${pattern.frequency}-%`);
            } else {
                sql += ` AND repetition = ?`;
                params.push(pattern.frequency);
            }

            db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                }

                const activities = rows.map(row => new Activity(
                    row.id,
                    row.category,
                    row.date,
                    row.iduser,
                    row.start_time,
                    row.end_time,
                    row.repetition,
                    row.description
                ));
                resolve(activities);
            });
        });
    };



};
