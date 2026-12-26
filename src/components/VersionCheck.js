import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { Platform } from 'react-native';
import BASE_URL from '../constant/Url';

const toNumber = value => {
	const parsed = Number(value);
	return Number.isNaN(parsed) ? 0 : parsed;
};

const toBoolean = value => {
	if (typeof value === 'boolean') return value;
	if (typeof value === 'string') {
		const normalized = value.trim().toLowerCase();
		return normalized === 'true' || normalized === '1';
	}
	if (typeof value === 'number') return value === 1;
	return false;
};

export const compareVersions = (first = '0.0.0', second = '0.0.0') => {
	const firstParts = String(first).split('.').map(toNumber);
	const secondParts = String(second).split('.').map(toNumber);
	const maxLength = Math.max(firstParts.length, secondParts.length);

	for (let index = 0; index < maxLength; index += 1) {
		const left = firstParts[index] || 0;
		const right = secondParts[index] || 0;

		if (left > right) return 1;
		if (left < right) return -1;
	}

	return 0;
};

export const getUpdateStatus = async () => {
	const appVersion = DeviceInfo.getVersion();
	const token = await AsyncStorage.getItem('token');
	const cleanToken = token ? token.replace(/"/g, '').trim() : '';

	const headers = {
		accept: 'application/json',
		'Content-Type': 'application/json',
	};

	if (cleanToken) {
		headers.Authorization = `Bearer ${cleanToken}`;
	}

	const response = await axios.post(
		`${BASE_URL}update/check`,
		{
			platform: Platform.OS,
			app_type: 'user',
			current_version: appVersion,
		},
		{ headers }
	);

	console.log('Update check response:', response?.data);

	const payload = response?.data?.data || {};
	const minimumVersion = payload.minimum_version || '0.0.0';
	const updateAvailable = Boolean(payload.update_available);
	const forceUpdateByApi = Boolean(payload.force_update);
	const forceUpdateByVersion = compareVersions(appVersion, minimumVersion) < 0;
	const forceUpdate = forceUpdateByApi || forceUpdateByVersion;
	const shouldShowUpdate = updateAvailable || forceUpdate;

	return {
		shouldShowUpdate,
		forceUpdate,
		updateUrl: payload.update_url || '',
		updateMessage: payload.update_message || 'A new update is available.',
		appVersion,
		minimumVersion,
	};
};