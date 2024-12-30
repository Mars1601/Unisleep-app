import Feedback from "../components/feedback.mjs";
import FeedbackDAO from "../dao/dao-feedback.mjs";

class FeedbackController {
    async getFeedback(){
        try{
            return await FeedbackDAO.getFeedback();
        }catch(err){
            console.error(err);
            return err;
        }
    }

    async getFeedbackByUserId(iduser){
        try{
            if(!iduser) {
                throw new Error('Suggested userId not specified.');
            }
            return await FeedbackDAO.getFeedbackByUserId(iduser);
        }catch(err){
            console.error(err);
            return err;
        }
    }

    async getLastFeedbackByUserId(iduser){
        try{
            if(!iduser) {
                throw new Error('Suggested userId not specified.');
            }
            return await FeedbackDAO.getLastFeedbackByUserId(iduser);
        }catch(err){
            console.error(err);
            return err;
        }
    }

    async createFeedback(iduser, q1, q2, q3, q4, q5){
        try{
            if(!iduser) {
                throw new Error('Suggested userId not specified.');
            }
            const questions = [q1, q2, q3, q4, q5];
            for(let i = 0; i<questions.length; i++){
                const q = questions[i];
                if(!q || !Number.isInteger(q) || q < 0 || q > 5){
                    throw new Error(`Question ${i + 1} must be an integer between 0 and 5.`);
                }
            }
            return await FeedbackDAO.createFeedback(iduser, q1, q2, q3, q4, q5);
        }catch(err){
            console.error(err);
            return err;
        }
    }
}

export default FeedbackController;