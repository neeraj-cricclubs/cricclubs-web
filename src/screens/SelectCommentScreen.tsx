import {Box, FlatList, Pressable, Text} from '@gluestack-ui/themed';
import {RouteProp} from '@react-navigation/native';
import {useDispatch} from 'react-redux';
import {Comment} from '../interfaces/commentsInterface';
import {StackParamsList} from '../interfaces/NavigationInterface';
import {AppStackParamList} from '../routes/AppStack';
import {setSelectedComment} from '../store/slices/commentSlice';
import {colors} from '../styles/colors';
import {setPredefinedComments} from '../utils/commentUtils';

interface SelectCommentScreenProps<T extends keyof AppStackParamList>
  extends StackParamsList<T> {
  route: RouteProp<{params: {title: string}}, 'params'>;
}

export const SelectCommentScreen = ({
  route,
  navigation,
}: SelectCommentScreenProps<'Select Comment'>) => {
  const dispatch = useDispatch();

  const {title} = route.params;

  /** === UI Actions === */

  const onClickComment = ({item}: {item: Comment}) => {
    dispatch(setSelectedComment(item?.desc));
    navigation.goBack();
  };

  /** === UI Actions End === */

  return (
    <FlatList
      flex={1}
      bg={colors.white}
      data={setPredefinedComments({title, batsmanName: ''})}
      renderItem={({item, index}) => (
        <Pressable
          mb={12}
          mx={20}
          mt={index === 0 ? 12 : 0}
          key={index}
          onPress={() => onClickComment({item})}>
          <Box
            p={16}
            elevation={'$1'}
            borderRadius={4}
            bg={colors.white}
            borderLeftWidth={8}
            borderColor={colors.primaryColor2}>
            <Text color={colors.dividerColor2}>{item?.desc}</Text>
          </Box>
        </Pressable>
      )}
    />
  );
};
