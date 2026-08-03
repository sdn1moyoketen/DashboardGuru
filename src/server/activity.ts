export class ActivityService {

    log(
        db: any,
        username: string,
        role: string,
        action: string,
        description: string,
        ip: string
    ) {

        if (!db.activityLogs) {

            db.activityLogs = [];

        }

        db.activityLogs.unshift({

            id: Date.now().toString(),

            waktu: new Date().toLocaleString(),

            username,

            role,

            action,

            description,

            ip

        });

    }

}

export const activity = new ActivityService();