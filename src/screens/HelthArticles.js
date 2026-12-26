import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Image,
} from 'react-native';
import React from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { S3_BASE_URL } from '../constant/Url';

const HelthArticles = () => {
    const navigation = useNavigation();
    const route = useRoute();

    // ✅ Data from Home
    const { data = [], title = 'Health articles' } = route.params || {};

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* ===== Header ===== */}
            <View style={styles.screenHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={require('../assets/back.png')}
                        style={styles.backButton}
                    />
                </TouchableOpacity>

                <Text style={styles.screenTitle}>{title}</Text>

                {/* Empty view to keep title centered */}
                <View style={{ width: 20 }} />
            </View>

            {/* ===== Section title ===== */}
            <Text style={styles.sectionTitle}>Latest articles</Text>

            {/* ===== Articles list ===== */}
            <View style={styles.articleList}>
                {data.map(item => (
                    <View key={item.id?.toString() || item.article_id?.toString()} style={styles.articleCard}>
                        {/* Image */}
                        <Image
                            source={{
                                uri: item.image
                                    ? `${S3_BASE_URL}${item.image}`
                                    : 'https://via.placeholder.com/300'
                            }}
                            style={styles.articleImage}
                        />

                        {/* Content */}
                        <View style={styles.articleContent}>
                            <Text style={styles.articleTitle}>{item.headline}</Text>
                            <Text style={styles.articleDesc}>{item.summary}</Text>
                            <Text style={styles.articleDate}>{item.published_date}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
};

export default HelthArticles;


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },

    /* ===== Header ===== */
    screenHeader: {
        marginTop: 25,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: 56,
        justifyContent: 'space-between',
    },

    backButton: {
        width: 20,
        height: 20,
    },

    screenTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },

    filterIcon: {
        width: 18,
        height: 18,
        tintColor: '#000',
    },

    /* ===== Section ===== */
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
        marginHorizontal: 16,
        marginVertical: 12,
    },

    /* ===== Article list ===== */
    articleList: {
        paddingHorizontal: 16,
    },

    articleCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#EEE',
    },

    articleImage: {
        width: '100%',
        height: 180,
        resizeMode: 'cover',
    },

    articleContent: {
        padding: 14,
    },

    articleTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
        marginBottom: 6,
    },

    articleDesc: {
        fontSize: 12,
        color: '#666',
        fontStyle: 'italic',
        lineHeight: 16,
        marginBottom: 10,
    },

    articleDate: {
        fontSize: 11,
        color: '#999',
    },
});
