export const cardNetworks = [
    {
        id: "visa",
        name: "Visa",
        pattern: /^4/,
        lengths: [13, 16, 19],
        cvvLength: 3
    },
    {
        id: "mastercard",
        name: "Mastercard",
        pattern: /^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/,
        lengths: [16],
        cvvLength: 3
    },
    {
        id: "amex",
        name: "American Express",
        pattern: /^3[47]/,
        lengths: [15],
        cvvLength: 4
    },
    {
        id: "discover",
        name: "Discover",
        pattern: /^(6011|65|64[4-9])/,
        lengths: [16, 17, 18, 19],
        cvvLength: 3
    },
    {
        id: "jcb",
        name: "JCB",
        pattern: /^(352[89]|35[3-8]\d)/,
        lengths: [16, 17, 18, 19],
        cvvLength: 3
    },
    {
        id: "unionpay",
        name: "UnionPay",
        pattern: /^62/,
        lengths: [16, 17, 18, 19],
        cvvLength: 3
    },
    {
        id: "diners",
        name: "Diners Club",
        pattern: /^(30[0-5]|36|38|39)/,
        lengths: [14, 16, 19],
        cvvLength: 3
    },
    {
        id: "troy",
        name: "TROY",
        pattern: /^9792/,
        lengths: [16],
        cvvLength: 3
    },
    {
        id: "maestro",
        name: "Maestro",
        pattern: /^(50|5[6-9]|6)/,
        lengths: [12, 13, 14, 15, 16, 17, 18, 19],
        cvvLength: 3
    }
];