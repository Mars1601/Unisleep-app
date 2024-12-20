import dayjs from 'dayjs';
export default function Feedback(id, q1, q2, q3, q4, q5, idUser, date) {
    this.id = id;
    this.q1 = q1;
    this.q2 = q2;
    this.q3 = q3;
    this.q4 = q4;
    this.q5 = q5;
    this.idUser = idUser;
    this.date = new dayjs(date).format('YYYY/MM/DD');
    this.toString = () => {
        return `Id: ${this.id}, ` +
            `Q1: ${this.q1 ?? "Not answered"}, ` +
            `Q2: ${this.q2 ?? "Not answered"}, ` +
            `Q3: ${this.q3 ?? "Not answered"}, ` +
            `Q4: ${this.q4 ?? "Not answered"}, ` +
            `Q5: ${this.q5 ?? "Not answered"}, ` +
            `IdUser: ${this.idUser}, ` +
            `Date: ${this.date}`;
    };
}