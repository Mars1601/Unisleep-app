import express from 'express';
import passport from 'passport';
import cors from 'cors';
import session from 'express-session';
import morgan from 'morgan';
import LocalStrategy from "passport-local";
import FeedbackDAO from './dao/dao-feedback.mjs';
import UserDao from './dao/dao-user.mjs';
import SuggestedActivityController from './controllers/controller-suggested_activity.mjs';
import { check, validationResult } from 'express-validator';
import ActivityController from './controllers/controller-activity.mjs';
import Activity from './components/activity.mjs';
import dayjs from 'dayjs';
import ConfigurationController from './controllers/controller-configuration.mjs';
const feedbackDAO = new FeedbackDAO();
const userDao = new UserDao();
const suggestedActivityController = new SuggestedActivityController();
const configurationController = new ConfigurationController();
const app = new express();
const port = 3001;

app.use(express.json());
app.use(passport.initialize());
app.use(morgan('dev'));

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});

const corsOptions = {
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
    const { q1, q2, q3, q4, q5, q6, q7 } = req.body;
    try {
        const lastFeedback = await feedbackDAO.getLastFeedbackByUserId(iduser);

        if (lastFeedback) { 
            const lastFeedbackDate = dayjs(lastFeedback.date);
            const today = dayjs();
            if (today.diff(lastFeedbackDate, 'day') < 7) {
                return res.status(400).json({ error: "You can only submit feedback once every 7 days." });
            }
        }
        const feedback = await feedbackDAO.createFeedback(iduser, q1, q2, q3, q4, q5, q6, q7);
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

app.get('/api/lastfeedback/', isLoggedIn, async (req, res) => {
  try {
    const iduser = req.user.id;
    const lastFeedback = await feedbackDAO.getLastFeedbackByUserId(iduser);
    if (!lastFeedback) {
      return res.status(404).json({ message: "No feedback found", lastFeedbackDate: null });
    }
    if (!lastFeedback.date) {
      return res.status(500).json({ message: "Errore interno, data non trovata", lastFeedbackDate: null });
    }
    res.json({ lastFeedbackDate: lastFeedback.date });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});




// Suggested Activities API

app.post('/api/suggested-activities/new', isLoggedIn, async (req, res) => {
  try {
      const suggestedActivity = {
        category: req.body.category, 
        userid: req.user.id, 
        date: req.body.date, 
        start_time: req.body.start_time, 
        end_time: req.body.end_time, 
        check: null
      };
      const result = await suggestedActivityController.addSuggestedActivity(suggestedActivity);
      res.status(200).json(result);
  } catch (err) {
    if (err.message === "Suggested activity not specified."){
      res.status(404).json({error: "Suggested activity not specified."});
    }
    else{
        res.status(503).json({ error: `Database error: ${err.message}` });
    }
  }
});

app.post('/api/suggested-activities/routine', isLoggedIn, async (req, res) => {
  try {
      const result = await suggestedActivityController.createRoutine(req.user.id);
      res.status(200).json(result);
  } catch (err) {
    if (err.message === "User ID not found."){
      res.status(404).json({error: "User ID not found."});
    }
    else{
        res.status(503).json({ error: `Database error: ${err.message}` });
    }
  }
});

app.get('/api/suggested-activities/:date', isLoggedIn, async (req, res) => {
  try {
      const activities = await suggestedActivityController.getSuggestedActivityByDate(req.params.date, req.user.id, );
      res.status(200).json(activities);
  } catch (err) {
    if(err.message === 'Date not specified.') {
      res.status(400).json({ error: 'Date not specified.' }); 
    }else if(err.message === 'Invalid date format. Expected format is YYYY-MM-DD.') {
      res.status(400).json({ error: 'Invalid date format. Expected format is YYYY-MM-DD.' }); 
    }else{
      res.status(503).json({ error: `Database error: ${err.message}` });
    }
    
  }
});


app.put('/api/suggested-activities/:id', isLoggedIn, async (req, res) => {
  try {
      const suggestedActivity = {
          id: Number(req.params.id),
          userid: 1,
          start_time: req.body.start_time,
          end_time: req.body.end_time,
      };
      const result = await suggestedActivityController.editSuggestedActivity(suggestedActivity);
      res.status(200).json(result);
  } catch (err) {
      if (err.message === 'It is not possible to change a suggested activity for an hour that has already passed.') {
          res.status(400).json({ error: 'It is not possible to change a suggested activity for an hour that has already passed.' });
      } else if (err.message === "Suggested Activity not found or not associated to the user"){
        res.status(404).json({error: "Suggested Activity not found or not associated to the user"});
      }else if (err.message === 'it is not possible to insert the activity in a past hour') {
          res.status(400).json({ error: 'It is not possible to insert the activity in a past hour' });
      } else if (err.message === 'The new suggested activity time overlaps with an existing activity.') {
          res.status(400).json({ error: 'The new suggested activity time overlaps with an existing activity.' });
      } else if (err.message === 'It is not possible to insert a new power nap activity as one already exists for the day.') {
          res.status(400).json({ error: 'It is not possible to insert a new power nap activity as one already exists for the day.' });
      } else if (err.message === "Invalid time format. Expected format is 'HH:mm'."){
        res.status(400).json({error: "Invalid time format. Expected format is 'HH:mm'."});
      }else if (err.message === "Suggested task ID not specified."){
        res.status(400).json({error: "Suggested task ID not specified."});
      }else if (err.message === "Suggested task ID must be an integer."){
        res.status(400).json({error: "Suggested task ID must be an integer."});
      }else if (err.message === "Start time or end time cannot be null."){
        res.status(400).json({error: "Start time or end time cannot be null."});
      }else {
          res.status(503).json({ error: `Database error: ${err.message}` });
      }
  }
});

app.delete('/api/suggested-activities/all', isLoggedIn, async (req, res) => {
  try {
      const date = dayjs().format('YYYY-MM-DD');
      const result = await suggestedActivityController.deleteTodaySuggestedActivities(date);
      res.status(200).json(result);
  } catch (err) {
       if (err.message === "No suggested activities found today"){
        res.status(404).json({error: "No suggested activities found today"});}
        else {
          res.status(503).json({ error: `Database error: ${err.message}` });
      }
  }
});

app.delete('/api/suggested-activities/:id', isLoggedIn, async (req, res) => {
  try {
      const result = await suggestedActivityController.deleteSuggestedActivity(Number(req.params.id));
      res.status(200).json(result);
  } catch (err) {
      if (err.message === 'It is not possible to delete a suggested activity for an hour that has already passed.') {
          res.status(400).json({ error: 'It is not possible to delete a suggested activity for an hour that has already passed.' });
      } else if (err.message === "Suggested Activity not found or not associated to the user"){
        res.status(404).json({error: "Suggested Activity not found or not associated to the user"});}
        else if (err.message === "Suggested task ID not specified."){
          res.status(400).json({error: "Suggested task ID not specified."});
        }else if (err.message === "Suggested task ID must be an integer."){
          res.status(400).json({error: "Suggested task ID must be an integer."});
        }
        else {
          res.status(503).json({ error: `Database error: ${err.message}` });
      }
  }
});


app.post('/api/suggested-activities/:id/check', isLoggedIn, async (req, res) => {
  try {
      const answer = {
          answer: req.body.answer,
          effective_start_time: req.body.effective_start_time,
          effective_end_time: req.body.effective_end_time
      };
      const result = await suggestedActivityController.checkSuggestedActivity(Number(req.params.id), req.user.id, answer);
      res.status(200).json(result);
  } catch (err) {
      if (err.message === 'Invalid answer value.') {
          res.status(400).json({ error: 'Invalid answer value.' });
      } else if (err.message === 'Invalid time format. Expected format is \'HH:mm\'.') {
          res.status(400).json({ error: 'Invalid time format. Expected format is \'HH:mm\'.' });
      } else if (err.message === "Suggested Activity not found or not associated to the user"){
        res.status(404).json({error: "Suggested Activity not found or not associated to the user"});}
        else {
          res.status(503).json({ error: `Database error: ${err.message}` });
      }
  }
});



// Activity API

const activityController = new ActivityController();

const categoryOptions = ['study', 'sport', 'lecture', 'meal', 'leisure', 'other'];
// Aggiungi queste nuove definizioni
const validDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const repetitionOptions = ['never', 'daily', 'monthly'];
const weeklyOptions = ['weekly', 'every-two-week'];

// Funzione di validazione per il formato della ripetizione
const validateRepetition = (value) => {
  // Controlla i formati base
  if (repetitionOptions.includes(value)) return true;

  // Speciaal check for every-two-week as base value
  if (weeklyOptions.includes(value)) return true;

  // Handle formats with days
  const days = value.split('-');
  
  // Remove potential days and check if the base frequency is valid
  const baseFrequency = days.filter(part => !validDays.includes(part)).join('-');
  if (!weeklyOptions.includes(baseFrequency)) return false;
  
  // Check if remaining parts are valid days
  const selectedDays = days.filter(part => validDays.includes(part));
  return selectedDays.length > 0 && selectedDays.every(day => validDays.includes(day));
};


//add activity
app.post('/api/activities', [
  check('category').isIn(categoryOptions).withMessage(`Category must be one of: ${categoryOptions.join(', ')}`),
  check('date').isISO8601().withMessage('Date must be in ISO8601 format'),
  check('start_time').isISO8601().withMessage('Start time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('end_time').isISO8601().withMessage('End time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('repetition').custom(validateRepetition)
      .withMessage('Invalid repetition format. Must be one of: never, daily, monthly, weekly, every-two-week, or weekly/every-two-week with specific days (e.g., weekly-mon-thu)'),
  check('description').optional().isString().withMessage('Description must be a string'),
  check('end_date').optional().isISO8601().withMessage('End date must be in ISO8601 format'),
  check('series_id').optional().isInt().withMessage('Series ID must be an integer')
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
      const { category, date, start_time, end_time, repetition, description,end_date,series_id } = req.body;
      const idUser = req.user.id;
      const activity = new Activity(null, category, date, idUser, start_time, end_time, repetition, description, end_date,series_id);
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
app.put('/api/activities/:id', [
  check('id').isInt().withMessage('Activity ID must be an integer'),
  check('category').isIn(categoryOptions).withMessage(`Category must be one of: ${categoryOptions.join(', ')}`),
  check('date').isISO8601().withMessage('Date must be in ISO8601 format'),
  check('start_time').isISO8601().withMessage('Start time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('end_time').isISO8601().withMessage('End time must be in YYYY-MM-DDTHH:mm:ss format'),
  check('repetition').custom(validateRepetition)
      .withMessage('Invalid repetition format. Must be one of: never, daily, monthly, weekly, every-two-week, or include specific days (e.g., weekly-mon-thu)'),
  check('editOption')
      .optional()
      .isIn(['single', 'all', 'from-this'])
      .withMessage('Edit option must be one of: "single", "all", or "from-this"'),
  check('description').optional().isString().withMessage('Description must be a string'),
  check('end_date').optional().isISO8601().withMessage('End date must be in ISO8601 format'),
  check('series_id').optional().isInt().withMessage('Series ID must be an integer')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
  }

  try {
      const { id } = req.params;
      const { editOption = 'single' } = req.body;
      const activity = new Activity(
          id,
          req.body.category,
          req.body.date,
          '1', // idUser
          req.body.start_time,
          req.body.end_time,
          req.body.repetition,
          req.body.description,
          req.body.end_date,
          req.body.series_id
      );
      const result = await activityController.editActivity(activity, editOption);
      res.status(200).json(result);
  } catch (err) {
      if (err.conflicts) {
          res.status(409).json({
              error: err.message,
              conflicts: err.conflicts
          });
      } else if (err.message === 'Database error') {
          res.status(505).json({ error: err.message });
      } else if (err.message === 'Activity not found') {
          res.status(404).json({ error: err.message });
      } else {
        console.log(err)
          res.status(400).json({ error: err.message });
      }
  }
});


app.delete('/api/activities/:id/repeated', isLoggedIn, [
  check('id').isInt().withMessage('Activity ID must be an integer'),
  check('deleteOption')
      .isIn(['all', 'week', 'month', 'from-this'])
      .withMessage('Delete option must be one of: all, week, month, from-this'),
  check('fromDate')
      .optional()
      .isISO8601()
      .withMessage('fromDate must be in YYYY-MM-DD format')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
  }

  try {
      const { id } = req.params;
      const { deleteOption = 'all', fromDate = null } = req.body;
      // Verifica che l'attività appartenga all'utente
      const activity = await activityController.getActivityById(id);
      if (!activity || activity.idUser !== req.user.id) {
          return res.status(404).json({ error: 'Activity not found or not owned by user' });
      }

      const result = await activityController.deleteRepeatedActivities(id, deleteOption, fromDate);
      res.status(200).json(result);
  } catch (err) {
      if (err.message === 'Database error') {
          res.status(505).json({ error: err.message });
      } else if (err.message === 'Activity not found') {
          res.status(404).json({ error: err.message });
      } else if (err.message === 'Cannot delete activities from past dates') {
          res.status(400).json({ error: err.message });
      } else {
          res.status(400).json({ error: err.message });
      }
  }
});

//delete activity
app.delete('/api/activities/:id', [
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


app.get('/api/activities/range/:startDate/:endDate', async (req, res) => {
  const { startDate, endDate } = req.params;
  const idUser = '1';

  // Check if dates are valid
  if (!dayjs(startDate).isValid() || !dayjs(endDate).isValid()) {
    return res.status(400).json({ error: 'Invalid date format' });
  }

  // Check if startDate is before endDate
  if (dayjs(startDate).isAfter(dayjs(endDate))) {
    return res.status(400).json({ error: 'startDate must be before endDate' });
  }

  try {
    const activities = await activityController.getActivitiesByDateRange(startDate, endDate, idUser);
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/activities/current/current', async (req, res) => {
  const iduser = '1';
  try{
    const currentActivity = await activityController.getCurrentActivity(iduser);
    if(currentActivity){
      res.status(200).json(currentActivity);
    }
  }catch(err){
    res.status(503).json({ error: `Database error: ${err.message}` });
  }
});

app.get('/api/activities/next/next',  async(req, res) => {
  const iduser = '1'
  try{
    const nextActivity = await activityController.getNextActivity(iduser);
    if(nextActivity){
      res.status(200).json(nextActivity);
    }else{
      res.status(404).json({ error: "No upcoming activity found" });
    }
  }catch(err){
    res.status(503).json({ error: `Database error: ${err.message}` });
  }
})

// Configuration API

app.get('/api/configuration', isLoggedIn, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  try {
    const result = await configurationController.getConfiguration();
    if (result) {
      res.status(200).json(result);
    } else {
      res.status(404).json({ error: 'Configuration not found' });
    }
  } catch (err) {
    if (err.message === 'Database error') {
      res.status(505).json({ error: err.message });
    } else {
      res.status(400).json({ error: err.message });
    }
  }
});

app.put('/api/configuration', isLoggedIn, async (req, res) => {
  console.log("USER:", req.user);
  try {
      const configuration = {
          power_nap_notification: req.body.power_nap_notification,
          feedback_notification: req.body.feedback_notification
      };
      const result = await configurationController.editConfiguration(configuration);
      
      if (result) {
          const response = result.changes !== undefined ? 
              { success: true, changes: result.changes } : 
              { success: true };
          
          res.status(200).json(response);
      } else {
          res.status(200).json({ success: true });
      }
  } catch (err) {
      console.error("Errore modifica configurazione:", err);
      res.status(503).json({ error: `Database error: ${err.message}` });
  }
});

