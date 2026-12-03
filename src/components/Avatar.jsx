/**
 * Profile photo with the "change photo" overlay. AVATAR_PHOTO is an inline placeholder image.
 */

export var AVATAR_PHOTO =
  'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%20160%22%3E%3Crect%20width%3D%22160%22%20height%3D%22160%22%20fill%3D%22%23e6ecf6%22%2F%3E%3Ccircle%20cx%3D%2280%22%20cy%3D%2262%22%20r%3D%2228%22%20fill%3D%22%237d8fa8%22%2F%3E%3Cpath%20d%3D%22M28%20160c4-34%2024-52%2052-52s48%2018%2052%2052z%22%20fill%3D%22%237d8fa8%22%2F%3E%3C%2Fsvg%3E';
export function Avatar({ tip, big }) {
  return (
    <span className={'ava' + (big ? ' big' : '')}>
      <img className={'av lg ph' + (big ? ' sxl' : '')} src={AVATAR_PHOTO} alt="" />
      <span className="avo" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3H9Zm3 4.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
      </span>
      <span className="avt" role="tooltip">
        {tip}
      </span>
    </span>
  );
}
