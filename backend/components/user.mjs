import dayjs from 'dayjs';


export default function User(id, username, email, name, surname, birthday){
    this.id = id;
    this.username = username;
    this.email = email;
    this.name = name;
    this.surname = surname;
    this.birthday = dayjs(birthday).format("YYYY/MM/DD");

    this.toString = () => {
        return `Id: ${this.id}, ` +
            `Username: ${this.username}, ` +
            `Email: ${this.email}, ` +
            `Name: ${this.name}, ` +
            `Surname: ${this.surname}, ` +
            `Birthday: ${this.birthday}, ` ;
    }
}