export function validateVehicle(data) {
  const errors = {};
  const currentYear = new Date().getFullYear();
  const isNonEmptyString = (value) =>
    typeof value === "string" && value.trim().length > 0;
  const toNumber = (value) => {
    if (
      typeof value !== "number" &&
      !(typeof value === "string" && value.trim() !== "")
    ) {
      return Number.NaN;
    }
    return Number(value);
  };

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { form: "Enter valid vehicle details." };
  }

  if (!isNonEmptyString(data.brand)) {
    errors.brand = "Brand is required.";
  }
  if (!isNonEmptyString(data.model)) {
    errors.model = "Model is required.";
  }
  if (!isNonEmptyString(data.location)) {
    errors.location = "Location is required.";
  }
  if (
    !isNonEmptyString(data.fuel) ||
    !["Petrol", "Diesel", "Hybrid", "Electric", "Other"].includes(data.fuel)
  ) {
    errors.fuel = "Fuel type is required.";
  }

  const price = toNumber(data.price);
  if (Number.isNaN(price)) {
    errors.price = "Price is required.";
  } else if (!Number.isFinite(price) || price <= 0) {
    errors.price = "Price must be above 0.";
  }

  const year = toNumber(data.year);
  if (Number.isNaN(year)) {
    errors.year = "Year is required.";
  } else if (!Number.isInteger(year) || year < 1980 || year > currentYear + 1) {
    errors.year = `Year must be between 1980 and ${currentYear + 1}.`;
  }

  const mileage = toNumber(data.mileage);
  if (Number.isNaN(mileage)) {
    errors.mileage = "Mileage is required.";
  } else if (!Number.isFinite(mileage)) {
    errors.mileage = "Mileage must be a valid number.";
  } else if (mileage < 0) {
    errors.mileage = "Mileage cannot be negative.";
  } else if (mileage > 1000000) {
    errors.mileage = "Mileage appears unrealistic.";
  }

  if (data.image !== undefined && data.image !== null) {
    if (typeof data.image !== "string") {
      errors.image = "Image URL must be a valid web address.";
    } else if (data.image.trim()) {
      try {
        const imageUrl = new URL(data.image.trim());
        if (!["http:", "https:"].includes(imageUrl.protocol)) {
          errors.image = "Image URL must use HTTP or HTTPS.";
        }
      } catch (error) {
        if (error instanceof TypeError) {
          errors.image = "Image URL must be a valid web address.";
        } else {
          throw error;
        }
      }
    }
  }

  return errors;
}
