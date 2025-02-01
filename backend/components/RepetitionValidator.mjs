class RepetitionValidator {
    constructor() {
        this.validDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        this.validFrequencies = ['never', 'daily', 'weekly', 'every-two-week', 'monthly'];
    }

    validate(repetition) {
        if (this.validFrequencies.includes(repetition)) {
            return true;
        }

        const parts = repetition.split('-');
        const frequency = parts[0];

        // Solo weekly e every-two-week possono avere giorni specificati
        if (!['weekly', 'every-two-week'].includes(frequency)) {
            throw new Error('Only weekly and every-two-week can specify days');
        }

        if (parts.length > 1) {
            const days = parts.slice(1);
            
            // Verifica che tutti i giorni siano validi
            const invalidDays = days.filter(day => !this.validDays.includes(day));
            if (invalidDays.length > 0) {
                throw new Error(`Invalid days specified: ${invalidDays.join(', ')}`);
            }

            // Verifica che non ci siano giorni duplicati
            if (new Set(days).size !== days.length) {
                throw new Error('Duplicate days specified');
            }
        }

        return true;
    }

    parseRepetition(repetition) {
        if (this.validFrequencies.includes(repetition)) {
            return {
                frequency: repetition,
                days: []
            };
        }

        const parts = repetition.split('-');
        return {
            frequency: parts[0],
            days: parts.slice(1)
        };
    }
}

export default RepetitionValidator;