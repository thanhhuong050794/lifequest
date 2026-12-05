import { findCharacterPreset } from './characterPresets.js';

const titles = {
  warrior: {
    metal: 'Bạch Kim Tướng - Tướng quân ánh kim',
    earth: 'Thổ Hoàng Giáp - Chiến binh giáp đất',
    wood: 'Bách Mộc Tướng - Tướng rừng đại thụ',
    fire: 'Xích Hỏa Quân - Chiến binh lửa đỏ',
    water: 'Thủy Long Vệ - Hộ vệ rồng nước',
  },
  mage: {
    metal: 'Bạch Kim Sư - Pháp sư ánh kim',
    earth: 'Thổ Linh Thuật - Bậc thầy thuật đất',
    wood: 'Thanh Mộc Sư - Pháp sư rừng xanh',
    fire: 'Xích Hỏa Thuật - Bậc thầy lửa đỏ',
    water: 'Huyền Thủy Sư - Pháp sư nước sâu',
  },
  assassin: {
    metal: 'Bạch Kim Ảnh - Bóng ma ánh kim',
    earth: 'Thổ Ẩn Sát - Sát thủ ẩn đất',
    wood: 'Thanh Mộc Ảnh - Bóng ma rừng xanh',
    fire: 'Xích Hỏa Sát - Sát thủ lửa đỏ',
    water: 'Huyền Thủy Ảnh - Bóng ma nước sâu',
  },
  ranger: {
    metal: 'Bạch Kim Hành - Lãng khách ánh kim',
    earth: 'Thổ Hoang Hành - Lữ khách vùng đất',
    wood: 'Thanh Mộc Phong - Ngọn gió rừng xanh',
    fire: 'Xích Hỏa Hành - Lãng khách lửa đỏ',
    water: 'Huyền Thủy Phong - Ngọn gió nước sâu',
  },
};

export function getCharacterTitle(classId, presetId) {
  const element = findCharacterPreset(presetId)?.element;
  return titles[classId]?.[element] ?? '';
}
