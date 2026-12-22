export const vision = {
   title: 'Detecting road lane lines with computer vision',
   description:
      'How to find lane markings in a video using Canny edge detection and the Hough transform.',
   date: '2020-09-19',
   slug: 'computer-vision-fundamentals',
};

export const grad = {
   title: 'A guide to applying to grad school in STEM',
   description:
      'Resources for writing a statement of purpose, asking for recommendations and following up.',
   date: '2021-12-23',
   slug: 'helpful-links-for-ms-stem-applicants',
};

export default [
   {
      title: 'Predicting the performance of multithreaded applications',
      date: '2022-05-17',
      url: 'https://nikhilvinaysharma.medium.com/performance-prediction-of-multi-threaded-applications-c2c98c7f43f8',
   },
   grad,
   {
      title: 'How neural style transfer works',
      date: '2021-01-04',
      url: 'https://nikhilvinaysharma.medium.com/ultimate-guide-to-style-transfer-using-deep-learning-988c4df90af7',
   },
   vision,
];

export const displayDate = (date) =>
   new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
   });
