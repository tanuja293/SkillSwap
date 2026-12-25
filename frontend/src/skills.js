export default [
 ['Web development','Technology','Build pages with HTML, CSS and JavaScript.'],
 ['Public speaking','Communication','Structure a talk and deliver it calmly.'],
 ['Graphic design','Creative','Make posters and logos that read clearly.'],
 ['Video editing','Creative','Cut footage into a short, watchable story.'],
 ['Photography','Creative','Use light and framing to take better shots.'],
 ['Spoken English','Communication','Practise everyday and interview conversation.'],
 ['Excel basics','Technology','Organise data with formulas and charts.'],
 ['Java programming','Technology','Learn classes, objects and problem solving.']
].map(([name, category, description], i) => ({ id: i + 1, name, category, description }));
