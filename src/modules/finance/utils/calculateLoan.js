export default function calculateLoan(amount, years, annualRate) {
  const principal = Number(amount);
  const termYears = Number(years);
  const rate = Number(annualRate);
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(termYears) ||
    !Number.isFinite(rate) ||
    principal < 0 ||
    termYears <= 0 ||
    rate < 0
  ) {
    throw new RangeError(
      "Loan amount must be non-negative, term must be positive, and rate must be non-negative.",
    );
  }

  const months = termYears * 12;
  if (!Number.isFinite(months) || months < 1) {
    throw new RangeError("Loan term must cover at least one month.");
  }
  if (principal === 0) {
    return 0;
  }
  if (rate === 0) {
    return Math.round((principal / months) * 100) / 100;
  }

  const monthlyRate = rate / 100 / 12;
  const monthlyPayment =
    (principal * monthlyRate) /
    (1 - Math.pow(1 + monthlyRate, -months));
  if (!Number.isFinite(monthlyPayment)) {
    throw new RangeError("Unable to calculate a finite monthly payment.");
  }

  return Math.round(monthlyPayment * 100) / 100;
}
