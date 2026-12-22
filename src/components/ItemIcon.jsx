import { withBase } from '../utils/assetPath';
import './ItemIcon.css';

const ItemIcon = ({ item }) => (
  <div className="item-icon">
    {item.image && (
      <img src={withBase(item.image)} alt={item.name || ''} className="item-image" />
    )}
    {item.name && <div className="item-caption">{item.name}</div>}
  </div>
);

export default ItemIcon;
