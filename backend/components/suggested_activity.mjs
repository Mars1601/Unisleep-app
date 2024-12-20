import dayjs from 'dayjs';

export default function SuggestedActivity(id, category, date, idUser, start_time, end_time, check) {
    this.id = id;
    this.category = category;
    this.date = dayjs(date).format('YYYY/MM/DD');
    this.idUser = idUser;
    this.start_time = dayjs(start_time).format('HH:mm:ss');
    this.end_time = dayjs(end_time).format('HH:mm:ss'); 
    this.check = check;

    this.toString = () => {
        return `Id: ${this.id}, ` +
            `Category: ${this.category}, ` +
            `Date: ${this.date}, ` +
            `Start Time: ${this.start_time}, ` +
            `End Time: ${this.end_time}, ` +
            `Check: ${this.check}, `;
    };
}