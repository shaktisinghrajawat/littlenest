import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'time12Hour',
  standalone: true
})
export class Time12HourPipe implements PipeTransform {

  transform(time: string): string {
    if (!time || time === "00:00") return "12:00 AM"; // Handle midnight
    let [hours, minutes] = time.split(":").map(Number);
    let period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12; // Convert 0 to 12 for midnight
    return `${hours}:${minutes.toString().padStart(2, "0")} ${period}`;
  }

}
