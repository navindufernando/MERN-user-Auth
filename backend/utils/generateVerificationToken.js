// this create a random verification token that has a six digits number
export const generateVerificationToken = () => Math.floor(100000 + Math.random() * 900000).toString();