const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf-8');
code = code.replace(
  'import React, { useEffect, useRef, useState, useCallback } from "react";',
  'import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";'
);
fs.writeFileSync('src/components/StudyRoom.tsx', code, 'utf-8');
