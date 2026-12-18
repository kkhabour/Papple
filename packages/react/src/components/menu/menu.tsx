"use client";

import type {MenuVariants} from "@papple/styles";
import type {ComponentPropsWithRef} from "react";

import {menuVariants} from "@papple/styles";
import React from "react";
import {Menu as MenuPrimitive} from "react-aria-components/Menu";

import {useResolvedClassName} from "../../utils";

/* -------------------------------------------------------------------------------------------------
 * Menu Root
 * -----------------------------------------------------------------------------------------------*/
interface MenuRootProps<T extends object>
  extends ComponentPropsWithRef<typeof MenuPrimitive<T>>, MenuVariants {
  className?: string;
}

function MenuRoot<T extends object>({className, ...props}: MenuRootProps<T>) {
  const styles = React.useMemo(() => menuVariants(), []);

  return (
    <MenuPrimitive
      className={useResolvedClassName(className, styles)}
      data-slot="menu"
      {...props}
    />
  );
}

MenuRoot.displayName = "Papple.Menu";

/* -------------------------------------------------------------------------------------------------
 * Exports
 * -----------------------------------------------------------------------------------------------*/
export {MenuRoot};

export type {MenuRootProps};
