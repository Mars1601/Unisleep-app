const SERVER_URL = 'http://10.17.73.9:3001/api';

const login = async (username, password) => {
  try { 
    const response = await fetch(`${SERVER_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ "username": username, "password": password }),
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Login failed');
    }
    
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to login: ${error.json}`);
  }
}

const logout = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/sessions/current`, {
      method: 'DELETE',
      credentials: 'include'
    });
    if (!response.ok) throw new Error('Logout failed');
    return true;
  } catch (error) {
    throw new Error(`Failed to logout: ${error.message}`);
  }
}

const getCredentials = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/sessions/current`, {
      method: 'GET',
      credentials: 'include'
    });
    if (!response.ok) throw new Error('No user logged in');
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to get credential: ${error.message}`);
  }
}

const fetchMonthActivities = async (startDate, endDate) => {
  try {
    const response = await fetch(
      `${SERVER_URL}/activities/range/${startDate}/${endDate}`
    );
    if (!response.ok) throw new Error(`Network response was not ok ${response.status}`);
    return await response.json(); 
  } catch (error) {
    throw new Error(`Failed to fetch activities: ${error.message}`);
  }
}; 

const deleteActivity = async (id) => {
  try {
    const response = await fetch(`${SERVER_URL}/activities/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Delete failed');
    return true;
  } catch (error) {
    throw new Error(`Failed to delete activity: ${error.message}`);
  }
};

const deleteRepeatedActivities = async (id, deleteOption, fromDate = null) => {
  try{
    const response = await fetch(`${SERVER_URL}/activities/${id}/repeated`, {
      method: "DELETE",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ deleteOption, fromDate }),
      credentials: 'include'
    });
    if(!response.ok){
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete repeated activities');
    }
    return true;
  }catch(error){
    throw new Error("Failed to delete repeated activities: ", error.message)
  }
}

const addActivity = async (activityData) => {
  try {
    const response = await fetch(`${SERVER_URL}/activities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(activityData),
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to add activity');
    }
    
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to add activity: ${error.message}`);
  }
};

const getActivityByDate = async (date) => { 
  try { 
    const response = await fetch(`${SERVER_URL}/activities/date/${date}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", 
    });
    if (!response.ok) throw new Error('Failed to fetch activities');
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to fetch activities: ${error.message}`);
  }
}

const getCurrentActivity = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/activities/current/current`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      }, 
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch current activity: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch current activity: ${error}`);
    throw error;
  }
};

const getNextActivity = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/activities/next/next`, {
      method: "GET", 
      headers: {
        "Content-Type": "application/json",
      }, 
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch next activity: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch next activity: ${error}`);
    throw error;
  }
};


    
//edit Activity
const editActivity= async (activity) => {
  try {
    const response = await fetch(`${SERVER_URL}/activities/${activity.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(activity),
      credentials: 'include'
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update activity');
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
};

const createRoutine = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/suggested-activities/routine`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include'
    });
    
    if (response.ok) {
      return true;
    }
    const errorText = await response.text();
    throw new Error(`Network error: ${response.status} - ${errorText}`);
  } catch (error) {
    console.log("Errore:"+ error);
    throw new Error(`Failed to create routine: ${error.message}`);
  }
}

const getSuggestedActivityByDate = async (date) => {  
  try {
    const response = await fetch(`${SERVER_URL}/suggested-activities/${date}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Network error: ${response.status} - ${errorText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to fetch suggested activities:", error);
    throw error;
  }
};


const editSuggestedActivity = async (suggested_activity) => {
  try {
    const response = await fetch(`${SERVER_URL}/suggested-activities/${suggested_activity.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(suggested_activity),
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to edit suggested activity');
    }
    
    return await response.json();
  } catch (error) {
    throw new Error(`Failed to edit suggested activity: ${error.message}`);
  }
}

const deleteSuggestedActivity = async (id) => {
  try {
    const response = await fetch(`${SERVER_URL}/suggested-activities/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Delete failed');
    return true;
  } catch (error) {
    throw new Error(`Failed to delete suggested activity: ${error.message}`);
  }
}

const deleteTodaySuggestedActivities = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/suggested-activities/all`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Delete failed');
    return true;
  } catch (error) {
    throw new Error(`Failed to delete suggested activity: ${error.message}`);
  }
}

const checkSuggestedActivity = async (activityId, answerData) => {
  try {
    const response = await fetch(`${SERVER_URL}/suggested-activities/${activityId}/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(answerData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      
      if (response.status === 400) {
        throw new Error(errorData.error || 'Invalid input data');
      } else if (response.status === 404) {
        throw new Error('Suggested Activity not found or not associated to the user');
      } else {
        throw new Error(errorData.error || 'Database error');
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Error checking suggested activity:', error);
    throw error;
  }
};

const addFeedback = async (ratings) => {
  try {
    const response = await fetch(`${SERVER_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        "q1": ratings[0],
        "q2": ratings[1],
        "q3": ratings[2],
        "q4": ratings[3],
        "q5": ratings[4],
        "q6": ratings[5],
        "q7": ratings[6],
      }),
      credentials: 'include'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create routine');
    }
    return await response.json();
  }catch (error) {
    throw new Error(`Failed to create feedback: ${error.message}`);
  }
}

const getLastFeedbackDate = async () => {
  try {
    const response = await fetch(`${SERVER_URL}/lastfeedback`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    const data = await response.json();
    if (!response.ok) {
      return { message: "Feedback can be submitted only once a week!", lastFeedbackDate: null };
    }

    return data;
  } catch (error) {
    return { message: "Error fetching feedback date.", lastFeedbackDate: null };
  }
};

const getConfiguration = async () => { 
  try {
    const response = await fetch(`${SERVER_URL}/configuration`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", 
    });
    if (!response.ok){
      const errorData = await response.json();
      throw new Error('Failed to fetch configuration'||errorData.error);
    }
    return await response.json();
  }catch (error) {
    throw new Error(`Failed to fetch configuration: ${error.message}`);
  }
};

const editConfiguration = async (configuration) => {
  try {
    const response = await fetch(`${SERVER_URL}/configuration`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(configuration),
      credentials: 'include',
    });

    if (!response.ok) {
      let errorData = {};
      try {
        errorData = await response.json(); // ⚠️ può crashare se body vuoto
      } catch (err) {
        throw new Error('Failed to edit configuration: empty error response');
      }
      throw new Error(errorData.error || 'Failed to edit configuration');
    }

    let data = null;
    try {
      data = await response.json(); // ⚠️ può crashare se non hai restituito JSON
    } catch {
      data = { success: true }; // fallback per risposte 204 No Content
    }

    console.log("Risposta dal server:", data);
    return data;

  } catch (error) {
    throw new Error(`Failed to edit configuration: ${error.message}`);
  }
};



const API = {
  login,
  logout,
  getCredentials,
  fetchMonthActivities,
  getActivityByDate,
  deleteActivity,
  addActivity,
  getCurrentActivity,
  getNextActivity,
  createRoutine,
  getSuggestedActivityByDate,
  editSuggestedActivity,
  deleteSuggestedActivity,
  checkSuggestedActivity,
  editActivity,
  deleteRepeatedActivities,
  addFeedback,
  getLastFeedbackDate,
  deleteTodaySuggestedActivities,
  getConfiguration,
  editConfiguration,
  // Aggiungi altre chiamate API qui
};

export default API;