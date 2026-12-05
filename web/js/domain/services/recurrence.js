/** @import { QuestRecurrence } from '../types.js' */
/**
 * Period keys use the device's local calendar, not UTC and not the UI language.
 * A daily key is `day:YYYY-MM-DD`. A weekly key is `week:YYYY-MM-DD`, where the
 * date is the Monday that opens that Monday–Sunday week.
 */
/**
 * @param {Date} date
 * @returns {string}
 */
export function localDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
/**
 * @param {string} value
 * @returns {boolean}
 */
export function isCalendarDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) {
        return false;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
/**
 * @param {Date} date
 * @returns {Date}
 */
export function mondayOf(date) {
    const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const weekday = local.getDay();
    const distance = weekday === 0 ? -6 : 1 - weekday;
    local.setDate(local.getDate() + distance);
    return local;
}
/**
 * @param {Exclude<QuestRecurrence, 'none'>} recurrence
 * @param {Date} date
 * @returns {string}
 */
export function periodKey(recurrence, date) {
    if (recurrence === 'daily') {
        return `day:${localDateKey(date)}`;
    }
    return `week:${localDateKey(mondayOf(date))}`;
}
/**
 * @param {QuestRecurrence} recurrence
 * @param {Date} date
 * @returns {string | null}
 */
export function currentPeriodKey(recurrence, date) {
    if (recurrence === 'none') {
        return null;
    }
    return periodKey(recurrence, date);
}
