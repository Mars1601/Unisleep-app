const SERVER_URL = 'http://192.168.189.183:3001/api';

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

const API = {
  fetchMonthActivities,
  deleteActivity,
  // Aggiungi altre chiamate API qui
};

export default API;