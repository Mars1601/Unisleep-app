import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    flex: 1,
  },
  dateText: { fontSize: 25, fontWeight: "bold", textAlign: "center", marginTop: 30, color: "black" },
  activitiesList: {
    padding: 16,
    paddingBottom: 80,
  },

  item: {
    elevation: 10,
    height: 80,
    borderColor: 'black',
    borderWidth: 1.5,
    width: '100%',
    padding: 15,
    borderRadius: 10,
    backgroundColor: 'white',
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  suggested: {
    elevation: 10,
    height: 80,
    borderColor: 'black',
    borderWidth: 1.5,
    width: '100%',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#C3DEE5',
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  suggestedMark: {
    opacity: 100,
    width: 40,
    height: 30,
    position: 'absolute',
    right: -3,
    top: 4,
  },

 /* suggestedMark: {
    opacity: 100,
    width: 60,
    height: 60,
    position: 'absolute',
    right: -9,
    top: -30,
  },*/


  pastActivityView: {
    borderWidth: 1,
    elevation: 0,
  },
  pastActivity: {
    opacity: 0.5,
  },
  time: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 6
  },
  name: {
    fontSize: 12,
    color: '#212121'
  },
  description: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121'
  },  


  currentTimeLine: {
    position: "absolute",
    left: 10,
    right: 10,
    backgroundColor: "rgba(255, 0, 0, 0.5)",
    height: 2,
    marginTop: 90,
    zIndex: 2000,
  },
  messageContainer: {
    bottom: 0,
    marginTop: 20,
    position: 'absolute',
    width: '100%',
    zIndex: 3000,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Colore nero trasparente
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'center',
    marginHorizontal: 20,
  },
  messageText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  rightSection: {
    position: 'relative',
    marginLeft: 10,
    alignSelf: 'center',
  },
  leftSection: {
    flex: 1, // Questo fa espandere la sezione sinistra
  },
  statusButton: {
    backgroundColor: '#4285F4',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  statusButtonText: {
    color: 'white',
    fontSize: 14,
  },
});

export default styles;