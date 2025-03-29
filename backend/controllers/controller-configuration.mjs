import ConfigurationDao from "../dao/dao-configuration.mjs";

class ConfigurationController {



    async editConfiguration(configuration) {
        try {
            const configurationDao = new ConfigurationDao();
            const result = await configurationDao.editConfiguration(configuration);
        } catch (error) {
            console.error(err);
            throw err;
        }
    }

    
    async getConfiguration() {
        try {
            const configurationDao = new ConfigurationDao();
            const result = await configurationDao.getConfiguration();
            return result;
        } catch (error) {
            console.error(err);
            throw err;
        }
    }

    
}

export default ConfigurationController;