export function getPassengerIdentityType(dateOfBirth) {
    if (typeof dateOfBirth!=="string"){
        return "Unknown";
    }
    const dateParts=dateOfBirth.split("/");
    if (dateParts.length!==3 || dateParts.some((part)=> part.trim()==="")){
        return "Unknown";
    }

    const [day,month,year]=dateParts.map(Number);
    const birthDate=new Date(year, month - 1, day);
    const today=new Date();

    if (!Number.isInteger(day) ||!Number.isInteger(month) ||!Number.isInteger(year) ||birthDate.getFullYear()!==year ||birthDate.getMonth()+1!== month ||birthDate.getDate()!==day ||birthDate>today){
        return "Unknown";
    }
    let age = today.getFullYear() - year;
    if (today.getMonth()+1<month ||(today.getMonth()+1===month && today.getDate()<day)){
        age -= 1;
    }
    return age>=18?"Adult":"Child";
}

//converts between the stored date format and the date input's required format
export function toDateInputValue(date) {
    if (typeof date!=="string"){
        return "";
    }
    const match=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
    if (!match) return "";
    const [,dayText,monthText,yearText]=match;
    const day=Number(dayText);
    const month=Number(monthText);
    const year=Number(yearText);
    const parsedDate=new Date(year,month-1,day);
    if (parsedDate.getFullYear()!==year ||parsedDate.getMonth()+1!==month ||parsedDate.getDate()!==day){
        return "";
    }
    return `${yearText}-${monthText.padStart(2,"0")}-${dayText.padStart(2,"0")}`;
}

export function fromDateInputValue(date) {
    const match=/^([\d]{4})-([\d]{2})-([\d]{2})$/.exec(date);
    if (!match){
        return "";
    }
    const [,yearText,monthText,dayText]=match;
    const day=Number(dayText);
    const month=Number(monthText);
    const year=Number(yearText);
    const parsedDate=new Date(year,month-1,day);

    if (parsedDate.getFullYear()!==year ||parsedDate.getMonth()+1!==month ||parsedDate.getDate()!==day){
        return "";
    }
    return `${dayText}/${monthText}/${yearText}`;
}