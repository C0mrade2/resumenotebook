//In order to format data itself --> I need to set up the formatter


const DATE_TIME_FORMATTER = Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
})


// Once I've applied the date time --> I want to make the function that will make format realizable

export function formatDateTime(date: Date) {
    return DATE_TIME_FORMATTER.format(date)
}