import db from "../db.mjs";

export default function ConfigurationDao() {
    this.editConfiguration=(configuration)=>{
        return new Promise((resolve,reject)=>{
            const sql="UPDATE configuration SET power_nap_notification=?, feedback_notification=? WHERE id=?";
            db.run(sql,[configuration.power_nap_notification, configuration.feedback_notification, 1],function(err){
                if (err) {
                    reject(err);
                  } else {
                    resolve({ success: true, changes: this.changes });
                  }
            });
        });
    };

    this.getConfiguration = () => {
        return new Promise((resolve, reject) => {
            const sql = "SELECT * FROM configuration WHERE id=?";
            db.get(sql, [1], (err, row) => {
                if (err) {
                    reject(err);
                }
                if (row) {
                    const configuration = {
                        power_nap_notification: row.power_nap_notification,
                        feedback_notification: row.feedback_notification
                    };
                    resolve(configuration);
                } else {
                    resolve(null);
                }
            });
        });
    };

}