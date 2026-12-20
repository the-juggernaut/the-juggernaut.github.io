// Shared across the demos so an applied change affects the routing preview.
export class Survey {
    months = 6;
    age = 9;
    get qualifies() {
        return this.age <= this.months;
    }
    get ageLabel() {
        return `${this.age} ${this.age === 1 ? 'month' : 'months'} ago`;
    }
}
