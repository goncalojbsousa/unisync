import { getCollections } from "../../db/collections";

export type NotificationPrefKey = "newAssessments" | "classVotes" | "heavyWeeks";

export type NotificationPrefsDto = Record<NotificationPrefKey, boolean>;

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefsDto = {
  newAssessments: true,
  classVotes: true,
  heavyWeeks: false,
};

export async function getUserNotificationPrefs(userId: string): Promise<NotificationPrefsDto> {
  const doc = await getCollections().notificationPreferences.findOne({ userId });
  if (!doc) return { ...DEFAULT_NOTIFICATION_PREFS };

  return {
    newAssessments: doc.newAssessments,
    classVotes: doc.classVotes,
    heavyWeeks: doc.heavyWeeks,
  };
}

export async function updateUserNotificationPrefs(
  userId: string,
  patch: Partial<NotificationPrefsDto>
): Promise<NotificationPrefsDto> {
  const current = await getUserNotificationPrefs(userId);
  const next: NotificationPrefsDto = {
    newAssessments: patch.newAssessments ?? current.newAssessments,
    classVotes: patch.classVotes ?? current.classVotes,
    heavyWeeks: patch.heavyWeeks ?? current.heavyWeeks,
  };

  await getCollections().notificationPreferences.updateOne(
    { userId },
    { $set: { ...next, userId, updatedAt: new Date() } },
    { upsert: true }
  );

  return next;
}

/** Filtra uma lista de destinatários mantendo apenas quem tem a preferência ativa. */
export async function filterUsersByNotificationPref(
  userIds: string[],
  prefKey: NotificationPrefKey
): Promise<string[]> {
  if (userIds.length === 0) return [];
  const docs = await getCollections()
    .notificationPreferences.find({ userId: { $in: userIds } })
    .toArray();
  const prefsByUser = new Map(docs.map((doc) => [doc.userId, doc]));

  return userIds.filter((userId) => {
    const doc = prefsByUser.get(userId);
    if (!doc) return DEFAULT_NOTIFICATION_PREFS[prefKey];
    return doc[prefKey];
  });
}
