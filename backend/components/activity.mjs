import dayjs from 'dayjs';

export default function Activity(id, category, date, idUser, start_time, end_time, repetition, description, end_date, series_id) {
    this.id = id;
    this.category = category;
    this.date = dayjs(date).format('YYYY-MM-DD');
    this.idUser = idUser;
    this.start_time = start_time;
    this.end_time = end_time; 
    this.repetition = repetition;
    this.description = description ?? null;
    this.end_date = end_date ?? null;
    this.series_id = series_id ?? null;

    this.toString = () => {
        return `Id: ${this.id}, ` +
            `Category: ${this.category}, ` +
            `Date: ${this.date}, ` +
            `Start Time: ${this.start_time}, ` +
            `End Time: ${this.end_time}, ` +
            `Repetition: ${this.repetition}, ` +
            `Description: ${this.description !== null ? this.description : 'N/A'}, ` +
            `End Date: ${this.end_date !== null ? this.end_date : 'N/A'}, ` +
            `Series ID: ${this.series_id !== null ? this.series_id : 'N/A'}`;
    };
}