import express from 'express';
import passport from 'passport';
import cors from 'cors';
import session from 'express-session';
import morgan from 'morgan';
import LocalStrategy from "passport-local";
import FeedbackDAO from './dao/dao-feedback.mjs';
import UserDao from './dao/dao-user.mjs';

const feedbackDAO = new FeedbackDAO();
const userDao = new UserDao();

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
            const feedback = await feedbackDAO.getFeedback();
            res.status(200).json(feedback);
        }catch(err){
            res.status(503).json({error: "Database error"})
        }
    }
);

app.get('/api/feedback/:id', isLoggedIn,
    async(req,res) => {
        const iduser = req.params.id;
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
        const iduser = req.params.id;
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

app.post('/api/feedback', isLoggedIn,
    async(req,res) => {
        const {iduser, q1, q2, q3, q4, q5} = req.body;
        try{
            const feedback = await feedbackDAO.createFeedback(iduser, q1, q2, q3, q4, q5);
            res.status(200).json(feedback);
        }catch(err){
            if(err.message == "Invalid feedback values. Must be numbers between 1 and 5."){
                res.status(400).json({error: "Invalid feedback values. Must be numbers between 1 and 5."})
            }else if (err.message == "Suggested userId not specified."){
                res.status(400).json({error: "Suggested userId not specified."})
            }else{
                res.status(503).json({error: "Database error"})
            }
        }
    }
)

// Suggested Activities API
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
      const activities = await suggestedActivityController.getSuggestedActivityByDate(req.user.id, req.params.date);
      res.status(200).json(activities);
  } catch (err) {
    if (err.message === 'User ID not specified.') {
      res.status(400).json({ error: 'User ID not specified.' });
    }
    else if(err.message === 'Date not specified.') {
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
          id: req.params.id,
          userid: req.user.id,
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
      } else {
          res.status(503).json({ error: `Database error: ${err.message}` });
      }
  }
});

app.delete('/api/suggested-activities/:id', isLoggedIn, async (req, res) => {
  try {
      const result = await suggestedActivityController.deleteSuggestedActivity(req.params.id, req.user);
      res.status(200).json(result);
  } catch (err) {
      if (err.message === 'It is not possible to delete a suggested activity for an hour that has already passed.') {
          res.status(400).json({ error: 'It is not possible to delete a suggested activity for an hour that has already passed.' });
      } else if (err.message === "Suggested Activity not found or not associated to the user"){
        res.status(404).json({error: "Suggested Activity not found or not associated to the user"});}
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
      const result = await suggestedActivityController.checkSuggestedActivity(req.params.id, req.user, answer);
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