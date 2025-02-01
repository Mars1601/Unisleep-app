const SERVER_URL = 'http://192.168.65.215:3001/api';

const fetchMonthActivities = async (startDate, endDate) => {
  try {
    const response = await fetch(
      `${SERVER_URL}/activities/range/${startDate}/${endDate}`
    );
    if (!response.ok) throw new Error('Network response was not ok ${response.status}');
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


const API = {
  fetchMonthActivities,
  deleteActivity,
  addActivity,
  // Aggiungi altre chiamate API qui
};

export default API;