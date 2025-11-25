module.exports = function parseAmount(input, walletBalance) {
    if (!input) return null;

    input = input.toLowerCase();

    if (input === "all" || input === "max" || input === "everything") {
        return walletBalance;
    }

    if (input === "half") {
        return Math.floor(walletBalance / 2);
    }

    if (input === "quarter" || input === "25%") {
        return Math.floor(walletBalance * 0.25);
    }

    if (input === "third" || input === "33%") {
        return Math.floor(walletBalance / 3);
    }

    // remove symbols, parse number
    const num = parseInt(input.replace(/[^0-9]/g, ""));
    if (!num || num <= 0) return null;

    return num;
};
