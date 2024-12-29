import dayjs from 'dayjs';

export default function SuggestedActivity(id, category, date, idUser, start_time, end_time, check, effective_start_time, effective_end_time) {
    this.id = id;
    this.category = category;
    this.date = dayjs(date).format('YYYY/MM/DD');
    this.idUser = idUser;
    this.start_time = dayjs(start_time).format('HH:mm:ss');
    this.end_time = dayjs(end_time).format('HH:mm:ss'); 
    this.check = check;
    this.effective_start_time = dayjs(effective_start_time).format('HH:mm:ss');
    this.effective_end_time = dayjs(effective_end_time).format('HH:mm:ss');

    this.toString = () => {
        return `Id: ${this.id}, ` +
            `Category: ${this.category}, ` +
            `Date: ${this.date}, ` +
            `Start Time: ${this.start_time}, ` +
            `End Time: ${this.end_time}, ` +
            `Check: ${this.check}, ` +
            `Effective Start Time: ${this.effective_start_time}, ` +
            `Effective End Time: ${this.effective_end_time}, `;
    };
}