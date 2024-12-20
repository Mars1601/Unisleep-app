import dayjs from 'dayjs';

export default function Activity(id, category, date, idUser, start_time, end_time, repetition, description) {
    this.id = id;
    this.category = category;
    this.date = new dayjs(date).format('YYYY/MM/DD');
    this.idUser = idUser;
    this.start_time = dayjs(start_time).format('HH:mm:ss');
    this.end_time = dayjs(end_time).format('HH:mm:ss'); 
    this.repetition = repetition;
    this.description = description;

    this.toString = () => {
        return `Id: ${this.id}, ` +
            `Categoria: ${this.category}, ` +
            `Data: ${this.date}, ` +
            `Orario Inizio: ${this.start_time}, ` +
            `Orario Fine: ${this.end_time}, ` +
            `Ripetizione: ${this.repetition}, ` +
            `Descrizione: ${this.description}`;
    };
}