import express from 'express';
import passport from 'passport';
import cors from 'cors';
import session from 'express-session';
import morgan from 'morgan';
import LocalStrategy from "passport-local";
import FeedbackDAO from './dao/dao-feedback.mjs';
import UserDao from './dao/dao-user.mjs';
import SuggestedActivityDAO from './dao/dao-suggested_activity.mjs';
import SuggestedActivityController from './controllers/controller-suggested_activity.mjs';
import { check, validationResult } from 'express-validator';
import ActivityController from './controllers/controller-activity.mjs';
import Activity from './components/activity.mjs';
import dayjs from 'dayjs';
const feedbackDAO = new FeedbackDAO();
const userDao = new UserDao();
const suggestedActivityDao = new SuggestedActivityDAO();
const suggestedActivityController = new SuggestedActivityController();
const app = new express();
const port = 3001;

app.use(express.json());
app.use(passport.initialize());
app.use(morgan('dev'));

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});

const corsOptions = {
  origin: 'http://localhost:5173',
  credentials: true
};
app.use(cors(corsOptions));

passport.use(new LocalStrategy(function (username, password, callback){
  userDao.getUserByCredentials(username, password)
      .then(user => {
        if (user.error === 'Wrong username') {
          return callback(null, false, 'Wrong username');
        }
        if (user.error === 'Wrong password') {
          return callback(null, false, 'Wrong password');
        }
          return callback(null, user);
      })
      .catch(err => callback(err));
  }
));

passport.serializeUser((user,callback) => {
  callback(null, user.id);
})

passport.deserializeUser((id,callback) => {
  userDao.getUserById(id)
      .then(user => {
          callback(null, user);
      })
      .catch(err => callback(err));
});

app.use(session({
  secret: "This is a secrete information used to initialize the session!",
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.authenticate("session"));

const isLoggedIn = (req, res, next) => {
  if(req.isAuthenticated()){
    return next();
  }
  return res.status(401).json({error: "Not authorized"});
}

const onValidationErrors = (validationResult, res) => {
  const errors = validationResult.formatWith(errorFormatter);
  return res.status(422).json({ validationErrors: errors.mapped() });
};

const errorFormatter = ({ msg }) => {
  return msg;
};

const validateDateParam = [
  check('date')
    .notEmpty()
    .withMessage('Date parameter is required.')
    .isLength({ min: 10, max: 10 })
    .withMessage('Date must be exactly 10 characters long (YYYY-MM-DD).')
    .custom((value) => dayjs(value, 'YYYY-MM-DD', true).isValid())
    .withMessage('Date must be in exact YYYY-MM-DD format.'),
];

//Users API
app.post('/api/sessions', function(req, res, next){
    passport.authenticate('local', (err, user, info) => {
      if(err)
        return next(err);
        if(!user){
          return res.status(401).json({error: info});
        }
        req.login(user, (err) => {
          if(err)
            return res.status(500).json({error: err})
          else{
            return res.json(user);
          }
        });
    })(req, res, next);
  });
  
  app.get('/api/sessions/current', (req,res) => {
    if(req.isAuthenticated()){
      res.status(200).json(req.user);
    }else{
      res.status(401).json({error: "Not authenticated"});
    }
  });
  
  app.delete('/api/sessions/current', (req,res) => {
    req.logout(() => {
      res.end();
    });
  });

//Feedback API
app.get('/api/feedback', isLoggedIn,
    async(req, res) => {
        try{
            const feedback = await feedbackDAO.getFeedback(req.user.id);
            res.status(200).json(feedback);
        }catch(err){
            res.status(503).json({error: "Database error"})
        }
    }
);

app.get('/api/feedback/:id', isLoggedIn,
    async(req,res) => {
        const iduser = parseInt(req.params.id);
        if(iduser !== req.user.id){
            return res.status(401).json({error: "You are not authorized to view this feedback."})
        }
        try{
            const feedback = await feedbackDAO.getFeedbackByUserId(iduser);
            res.status(200).json(feedback);
        }catch(err){
            if (err.message == "Suggested userId not specified."){
                res.status(400).json({error: "Suggested userId not specified."})
            }else{
                res.status(503).json({error: "Database error"});
            }
        }
    }
);

app.get('/api/lastfeedback/:id', isLoggedIn,
    async(req,res) => {
        const iduser = parseInt(req.params.id);
        if(iduser !== req.user.id){
            return res.status(401).json({error: "You are not authorized to view this feedback."})
        }
        try{
            const feedback = await feedbackDAO.getLastFeedbackByUserId(iduser);
            res.status(200).json(feedback);
        }catch(err){
            if (err.message == "Suggested userId not specified."){
                res.status(400).json({error: "Suggested userId not specified."})
            }else{
                res.status(503).json({error: "Database error"});
            }
        }
    }
);

app.post('/api/feedback', isLoggedIn, async (req, res) => {
    const iduser = req.user.id;
    const { q1, q2, q3, q4, q5 } = req.body;
    try {
        const lastFeedback = await feedbackDAO.getLastFeedbackByUserId(iduser);

        if (lastFeedback) { 
            const lastFeedbackDate = dayjs(lastFeedback.date);
            const today = dayjs();
            if (today.diff(lastFeedbackDate, 'day') < 7) {
                return res.status(400).json({ error: "You can only submit feedback once every 7 days." });
            }
        }
        const feedback = await feedbackDAO.createFeedback(iduser, q1, q2, q3, q4, q5);
        res.status(200).json(feedback);

    } catch (err) {
        if (err.message === "Invalid feedback values. Must be numbers between 1 and 5.") {
            res.status(400).json({ error: "Invalid feedback values. Must be numbers between 1 and 5." });
        } else if (err.message === "Suggested userId not specified.") {
            res.status(400).json({ error: "Suggested userId not specified." });
        } else {
            console.error(err); 
            res.status(503).json({ error: "Database error" });
        }
    }
});


// Suggested Activities API

const answerOptions = ['Yes', 'No', 'Partially'];
app.post('/api/suggested-activities/routine', isLoggedIn, async (req, res) => {
  try {
    const result = await suggestedActivityController.createRoutine(req.user.id);
    res.status(200).json(result);
  } catch (err) {
    if (err.message === "User ID not found."){
      res.status(404).json({error: "User ID not found."});
    }
    else if(err.message === 'A suggested activity already exists for today. Creation of new activities is not allowed.') {
      res.status(400).json({ error: 'A suggested activity already exists for today. Creation of new activities is not allowed.' });  
    }
    else{
      res.status(503).json({ error: `Database error: ${err.message}` });
    }
  }
});

app.get('/api/suggested-activities/:date?', isLoggedIn, validateDateParam, async (req, res) => {
  const validationErrors = validationResult(req);
  if (!validationErrors.isEmpty()) {
    return onValidationErrors(validationErrors, res);
  }
  try {
      const activities = await suggestedActivityController.getSuggestedActivityByDate(req.params.date, req.user.id);
      res.status(200).json(activities);
  } catch (err) {
    
    res.status(503).json({ error: `Database error: ${err.message}` });
    
  }
});


app.put('/api/suggested-activities/:id?', isLoggedIn, [
  check('id').notEmpty().withMessage("Suggested Activity Id must not be empty").isInt().withMessage('Activity ID must be an integer'),
  check('start_time').notEmpty().withMessage('Start Time is required.').isLength({ min: 19, max: 19 }).withMessage('Start Time must be exactly 19 characters long (YYYY-MM-DDTHH:mm:ss).').custom((value) => dayjs(value, 'YYYY-MM-DDTHH:mm:ss', true).isValid()).withMessage('Start Time must be in exact YYYY-MM-DDTHH:mm:ss format.'),
  check('end_time').notEmpty().withMessage('End Time is required.').isLength({ min: 19, max: 19 }).withMessage('End Time must be exactly 19 characters long (YYYY-MM-DDTHH:mm:ss).').custom((value) => dayjs(value, 'YYYY-MM-DDTHH:mm:ss', true).isValid()).withMessage('End Time must be in exact YYYY-MM-DDTHH:mm:ss format.'),
],
  async (req, res) => {
  
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return onValidationErrors(validationErrors, res);
    }
    try {
      const suggestedActivity = {
        id: Number(req.params.id),
        userid: req.user.id,
        start_time: req.body.start_time,
        end_time: req.body.end_time,
      };
      const result = await suggestedActivityController.editSuggestedActivity(suggestedActivity);
      if (result instanceof Error) {
        if (result.message === 'Suggested Activity not found or not associated to the user') {
          return res.status(404).json({ error: "Suggested activity not found or not associated to the user" });
        }
      }
      res.status(200).json(result);
    } 
    catch (err) {
      if (err.message === 'It is not possible to change a suggested activity for an hour that has already passed.') {
        res.status(400).json({ error: 'It is not possible to change a suggested activity for an hour that has already passed.' });
      }
      else if (err.message === 'Start time cannot be after end time.') {
        res.status(400).json({ error: 'Start time cannot be after end time.' });
      } 
      else if (err.message === 'It is not possible to insert the activity in a past hour') {
        res.status(400).json({ error: 'It is not possible to insert the activity in a past hour' });
      } 
      else if (err.message === 'The new suggested activity time overlaps with an existing activity.') {
        res.status(400).json({ error: 'The new suggested activity time overlaps with an existing activity.' });
      }else {
        res.status(503).json({ error: `Database error: ${err.message}` });
      }
    }
  });


app.delete('/api/suggested-activities/:id?', [
  check('id').notEmpty().withMessage("Suggested Activity Id must not be empty").isInt().withMessage('Activity ID must be an integer'),
], isLoggedIn, async (req, res) => {
  const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return onValidationErrors(validationErrors, res);
    }
  try {
    const id  = req.params.id;
    const userid = req.user.id;
    
    const result = await suggestedActivityController.deleteSuggestedActivity(id, userid);
    
    if (result) {
      res.status(200).json({ message: "Suggested activity deleted successfully" });
    } 
  } 
  catch (err) {
    console.error('Error:', err.message);
    if (err.message === 'Suggested activity not found or not associated to the user') {
      res.status(404).json({ error: 'Suggested activity not found or not associated to the user' });
    } 
    else if (err.message === 'Database error: ...') {
      res.status(503).json({ error: `Database error: ${err.message}` });
    } 
    else if (err.message === 'It is not possible to delete an activity with category "sleeping_time".') {
      res.status(400).json({ error: 'It is not possible to delete an activity with category "sleeping_time".' });
    } 
  }
});

app.post('/api/suggested-activities/check/:id?', isLoggedIn, 
[ check('id').notEmpty().withMessage("Suggested Activity Id must not be empty").isInt().withMessage('Activity ID must be an integer'),
  check('answer').isIn(answerOptions).withMessage(`The Answer must be one of: ${answerOptions.join(', ')}`),
  check('effective_start_time').if((value, { req }) => req.body.answer === "Partially").notEmpty().withMessage('Effective Start Time is required.').isLength({ min: 19, max: 19 }).withMessage('Effective Start Time must be exactly 19 characters long (YYYY-MM-DDTHH:mm:ss).').custom((value) => dayjs(value, 'YYYY-MM-DDTHH:mm:ss', true).isValid()).withMessage('Effective Start Time must be in exact YYYY-MM-DDTHH:mm:ss format.'),
  check('effective_end_time').if((value, { req }) => req.body.answer === "Partially").notEmpty().withMessage('Effective End Time is required.').isLength({ min: 19, max: 19 }).withMessage('Effective End Time must be exactly 19 characters long (YYYY-MM-DDTHH:mm:ss).').custom((value) => dayjs(value, 'YYYY-MM-DDTHH:mm:ss', true).isValid()).withMessage('Effective End Time must be in exact YYYY-MM-DDTHH:mm:ss format.'),
],async (req, res) => {
  const validationErrors = validationResult(req);
  if (!validationErrors.isEmpty()) {
    return onValidationErrors(validationErrors, res);
  }
  try {
    const answer = {
      answer: req.body.answer,
      effective_start_time: req.body.effective_start_time,
      effective_end_time: req.body.effective_end_time
    };
    const result = await suggestedActivityController.checkSuggestedActivity(Number(req.params.id), req.user.id, answer);
    if (result instanceof Error) {
      if (result.message === 'Suggested Activity not found or not associated to the user') {
        return res.status(404).json({ error: "Suggested activity not found or not associated to the user" });
      }
    }
    res.status(200).json(result);
  } 
  catch (err) {
    if (err.message === 'Start time cannot be after end time.') {
      res.status(400).json({ error: 'Start time cannot be after end time.' });
    }
    else if (err.message === 'Cannot check the activity because it is not yet finished.') {
      res.status(400).json({ error: 'Cannot check the activity because it is not yet finished.' });
    }
    else{
      res.status(503).json({ error: `Database error: ${err.message}` });
    }    
  }
});



// Activity API

const activityController = new ActivityController();

const categoryOptions = ['study', 'sport', 'lecture', 'meal', 'leisure', 'other'];
const repetitionOptions = ['never', 'daily', 'weekly', 'every two week', 'monthly', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
//add activity
app.post('/api/activities', isLoggedIn, [
  check('category').isIn(categoryOptions).withMessage(`Category must be one of: ${categoryOptions.join(', ')}`),
  check('date').isISO8601().withMessage('Date must be in ISO8601 format'),
  check('start_time').isISO8601().withMessage('Start time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('end_time').isISO8601().withMessage('End time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('repetition').isIn(repetitionOptions).withMessage(`Repetition must be one of: ${repetitionOptions.join(', ')}`),
  check('description').optional().isString().withMessage('Description must be a string')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  const { date, start_time, end_time } = req.body;
  if (date !== start_time.split('T')[0] || date !== end_time.split('T')[0]) {
    return res.status(400).json({ error: 'Date must match the date part of start_time and end_time' });
  }


  try {
    const {category, date, start_time, end_time, repetition, description } = req.body;
    const idUser = req.user.id; 
    const activity = new Activity(null, category, date, idUser, start_time, end_time, repetition, description);
    console.log(activity);
    const result = await activityController.addActivity(activity);
    res.status(201).json(result);
  } catch (err) {
    if (err.message === 'Database error') {
      res.status(505).json({ error: err.message });
    } else {
      res.status(400).json({ error: err.message });
    }
  }
});

//edit activity
app.put('/api/activities/:id', isLoggedIn, [
  check('id').isInt().withMessage('Activity ID must be an integer'),
  check('category').isIn(categoryOptions).withMessage(`Category must be one of: ${categoryOptions.join(', ')}`),
  check('date').isISO8601().withMessage('Date must be in ISO8601 format'),
  check('start_time').isISO8601().withMessage('Start time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('end_time').isISO8601().withMessage('End time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('repetition').isIn(repetitionOptions).withMessage(`Repetition must be one of: ${repetitionOptions.join(', ')}`),
  check('description').optional().isString().withMessage('Description must be a string')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  const { date, start_time, end_time } = req.body;
  if (date !== start_time.split('T')[0] || date !== end_time.split('T')[0]) {
    return res.status(400).json({ error: 'Date must match the date part of start_time and end_time' });
  }

  try {
    const { id } = req.params;
    const { category, date, start_time, end_time, repetition, description } = req.body;
    const idUser = req.user.id; 
    const activity = new Activity(id, category, date, idUser, start_time, end_time, repetition, description);
    const result = await activityController.editActivity(activity);
    if (!result) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    res.status(200).json(result);
  } catch (err) {
    if (err.message === 'Database error') {
      res.status(505).json({ error: err.message });
    }else if (err.message === 'Activity not found') {
      res.status(404).json({ error: err.message });
    } 
    else {
      res.status(400).json({ error: err.message });
    }
  }
});

//delete activity
app.delete('/api/activities/:id', isLoggedIn, [
  check('id').isInt().withMessage('Activity ID must be an integer')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const result = await activityController.deleteActivity(id);
    res.status(200).json(result);
  } catch (err) {
    if (err.message === 'Database error') {
      res.status(505).json({ error: err.message });
    }else if (err.message === 'Activity not found') {
      res.status(404).json({ error: err.message });
    }else {
      res.status(400).json({ error: err.message });
    }
  }
});

//get activities by date
app.get('/api/activities/date/:date', isLoggedIn, [
  check('date').isISO8601().withMessage('Date must be in ISO8601(YYYY-MM-DD) format'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    let { date } = req.params;
    date= dayjs(date).format('YYYY-MM-DD')
    const idUser = req.user.id; 
    const result = await activityController.getActivityByDate(date, idUser);
    res.status(200).json(result);
  } catch (err) {
    if (err.message === 'Database error') {
      res.status(505).json({ error: err.message });
    } else {
      res.status(400).json({ error: err.message });
    }
  }
});

//get activities by id
app.get('/api/activities/:id', isLoggedIn, [
  check('id').isInt().withMessage('Activity ID must be an integer')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const { id } = req.params;
    const result = await activityController.getActivityById(id);
    if (result) {
      res.status(200).json(result);
    } else {
      res.status(404).json({ error: 'Activity not found' });
    }
  } catch (err) {
    if (err.message === 'Database error') {
      res.status(505).json({ error: err.message });
    } else {
      res.status(400).json({ error: err.message });
    }
  }
});