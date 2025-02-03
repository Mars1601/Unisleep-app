class RepetitionValidator {
    constructor() {
        this.validDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
        this.validFrequencies = ['never', 'daily', 'weekly', 'every-two-week', 'monthly'];
    }

    validate(repetition) {
        // Prima controlla se è una frequenza base valida
        if (this.validFrequencies.includes(repetition)) {
            return true;
        }

        // Trova la frequenza base controllando se la stringa inizia con una delle frequenze valide
        const baseFrequency = this.validFrequencies.find(freq => repetition.startsWith(freq));
        if (!baseFrequency) {
            throw new Error('Invalid repetition frequency');
        }

        // Solo weekly e every-two-week possono avere giorni
        if (!['weekly', 'every-two-week'].includes(baseFrequency)) {
            throw new Error('Only weekly and every-two-week can specify days');
        }

        // Se c'è qualcos'altro oltre la frequenza base, devono essere giorni validi
        if (repetition.length > baseFrequency.length) {
            // Estrai i giorni dopo il primo trattino che segue la frequenza base
            const days = repetition.substring(baseFrequency.length + 1).split('-');
            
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
        // Prima controlla se è una frequenza base
        if (this.validFrequencies.includes(repetition)) {
            return {
                frequency: repetition,
                days: []
            };
        }

        // Trova la frequenza base
        const baseFrequency = this.validFrequencies.find(freq => repetition.startsWith(freq));
        const days = repetition.substring(baseFrequency.length + 1).split('-').filter(Boolean);

        return {
            frequency: baseFrequency,
            days: days
        };
    }
}

export default RepetitionValidator;