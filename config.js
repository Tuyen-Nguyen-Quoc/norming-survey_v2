// ROUND 2 settings. Edit only the values between the quotes or the numbers.
const CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbximB4qDWETACmwQ-fnZg0PEHlYLamMFWBZKVD0HB0GqKd6VLRGjdcl4fFMQSxFsXosEQ/exec',          // paste the round-2 Apps Script web app URL (ends in /exec) between the quotes
  TOKEN: 'StnGx0atrT6x4OO6scIt2NJMDbXCUj08cv0fAvRN', // same as TOKEN in the round-2 Code.gs; change both or neither
  SURVEY_ID: 'norming2',   // round 2: keeps saved progress and row IDs apart from round 1 ('norming')
  SURVEY_VERSION: '2.0.0',
  LOW_RATING_MAX: 4,       // meaning ratings at or below this open the suggestion box
  BREAK_SECONDS: 120,      // compulsory break after familiarity and after concreteness
};
